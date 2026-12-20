import crypto from "crypto";
import { z } from "zod";
import MeetingRoom from "../models/MeetingRoom.js";
import Conversation from "../models/Conversation.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createMeeting = asyncHandler(async (req, res) => {
  const parsed = z.object({
    conversationId: z.string().min(1),
    title: z.string().trim().max(120).optional(),
    scheduledAt: z.string().datetime().optional()
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid meeting details" });
  const conversation = await Conversation.findOne({ _id: parsed.data.conversationId, participants: req.user._id });
  if (!conversation) return res.status(404).json({ message: "Conversation not found" });
  const room = await MeetingRoom.create({
    conversation: conversation._id, createdBy: req.user._id,
    title: parsed.data.title || "LandConnect meeting",
    scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : null,
    roomCode: crypto.randomBytes(6).toString("hex").toUpperCase()
  });
  res.status(201).json({ room });
});

export const listMeetings = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id }).select("_id");
  const ids = conversations.map(c => c._id);
  const rooms = await MeetingRoom.find({ conversation: { $in: ids } }).sort({ createdAt: -1 }).limit(50);
  res.json({ rooms });
});
