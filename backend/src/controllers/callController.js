import { z } from "zod";
import CallSession from "../models/CallSession.js";
import Conversation from "../models/Conversation.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listCalls = asyncHandler(async (req, res) => {
  const calls = await CallSession.find({ $or: [{ caller: req.user._id }, { recipient: req.user._id }] })
    .populate("caller recipient", "name role avatarUrl").sort({ createdAt: -1 }).limit(50);
  res.json({ calls });
});

export const createCall = asyncHandler(async (req, res) => {
  const parsed = z.object({ conversationId: z.string().min(1), mode: z.enum(["AUDIO", "VIDEO"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid call request" });
  const conversation = await Conversation.findOne({ _id: parsed.data.conversationId, participants: req.user._id }).populate("participants", "name");
  if (!conversation) return res.status(404).json({ message: "Conversation not found" });
  const recipient = conversation.participants.find(p => String(p._id) !== String(req.user._id));
  if (!recipient) return res.status(400).json({ message: "Call recipient unavailable" });
  const active = await CallSession.findOne({ status: { $in: ["RINGING", "ACCEPTED"] }, $or: [{ caller: req.user._id }, { recipient: req.user._id }, { caller: recipient._id }, { recipient: recipient._id }] });
  if (active) return res.status(409).json({ message: "One of the participants is already in a call" });
  const call = await CallSession.create({ caller: req.user._id, recipient: recipient._id, conversation: conversation._id, mode: parsed.data.mode });
  const populatedCall = await call.populate("caller recipient", "name role avatarUrl");

  // Notify the recipient immediately that a call is ringing.
  const io = req.app.get("io");
  io?.to(`user:${recipient._id}`).emit("call:signal", {
    callId: String(call._id),
    type: "ringing",
    payload: { call: populatedCall },
    from: String(req.user._id),
  });

  res.status(201).json({ call: populatedCall });
});

export const updateCallStatus = asyncHandler(async (req, res) => {
  const parsed = z.object({ status: z.enum(["ACCEPTED", "REJECTED", "ENDED", "MISSED"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid call status" });
  const call = await CallSession.findById(req.params.id);
  if (!call) return res.status(404).json({ message: "Call not found" });
  if (![String(call.caller), String(call.recipient)].includes(String(req.user._id))) return res.status(403).json({ message: "Not a participant in this call" });
  const userId = String(req.user._id);
  const isCaller = String(call.caller) === userId;
  const isRecipient = String(call.recipient) === userId;
  const nextStatus = parsed.data.status;

  if (["ENDED", "REJECTED", "MISSED"].includes(call.status)) {
    return res.status(409).json({ message: "Call has already finished" });
  }

  // Only the recipient can accept or reject an incoming call.
  if (["ACCEPTED", "REJECTED"].includes(nextStatus) && !isRecipient) {
    return res.status(403).json({ message: "Only the recipient can accept or reject this call" });
  }

  // MISSED is a recipient-side outcome; either participant may end an active call.
  if (nextStatus === "MISSED" && !isRecipient) {
    return res.status(403).json({ message: "Only the recipient can mark this call as missed" });
  }

  if (nextStatus === "ACCEPTED" && call.status !== "RINGING") {
    return res.status(409).json({ message: "Only a ringing call can be accepted" });
  }

  if (nextStatus === "REJECTED" && call.status !== "RINGING") {
    return res.status(409).json({ message: "Only a ringing call can be rejected" });
  }

  if (nextStatus === "ENDED" && !["RINGING", "ACCEPTED"].includes(call.status)) {
    return res.status(409).json({ message: "Call cannot be ended from its current state" });
  }

  call.status = nextStatus;
  if (["ENDED", "REJECTED", "MISSED"].includes(call.status)) call.endedAt = new Date();
  await call.save();
  res.json({ call });
});
