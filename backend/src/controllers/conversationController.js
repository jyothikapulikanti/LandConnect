import { z } from "zod";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import Listing from "../models/Listing.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({ participants: req.user._id })
    .populate("participants", "name role avatarUrl lastSeenAt")
    .populate("listing", "title price location images")
    .populate({ path: "lastMessage", populate: { path: "sender", select: "name" } })
    .sort({ lastMessageAt: -1 });
  res.json({ conversations });
});

export const createConversation = asyncHandler(async (req, res) => {
  const schema = z.object({ participantId: z.string().min(1), listingId: z.string().optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "A valid participant is required" });
  if (parsed.data.participantId === String(req.user._id)) return res.status(400).json({ message: "You cannot start a conversation with yourself" });
  const participant = await User.findById(parsed.data.participantId);
  if (!participant || !participant.isActive) return res.status(404).json({ message: "User not found" });
  let listing = null;
  if (parsed.data.listingId) {
    listing = await Listing.findById(parsed.data.listingId);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
  }
  let conversation = await Conversation.findOne({
    participants: { $all: [req.user._id, participant._id], $size: 2 },
    listing: listing?._id || null
  });
  if (!conversation) conversation = await Conversation.create({
    participants: [req.user._id, participant._id], listing: listing?._id || null, createdBy: req.user._id
  });
  conversation = await conversation.populate("participants", "name role avatarUrl");
  res.status(201).json({ conversation });
});

export const listMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findOne({ _id: req.params.id, participants: req.user._id });
  if (!conversation) return res.status(404).json({ message: "Conversation not found" });
  const before = req.query.before ? new Date(String(req.query.before)) : new Date();
  const messages = await Message.find({ conversation: conversation._id, createdAt: { $lt: before } })
    .populate("sender", "name role avatarUrl").sort({ createdAt: -1 }).limit(50);
  await Message.updateMany({ conversation: conversation._id, sender: { $ne: req.user._id }, readBy: { $ne: req.user._id } }, { $addToSet: { readBy: req.user._id } });
  res.json({ messages: messages.reverse() });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const parsed = z.object({ text: z.string().trim().min(1).max(4000) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Message cannot be empty" });
  const conversation = await Conversation.findOne({ _id: req.params.id, participants: req.user._id });
  if (!conversation) return res.status(404).json({ message: "Conversation not found" });
  const message = await Message.create({ conversation: conversation._id, sender: req.user._id, text: parsed.data.text, readBy: [req.user._id] });
  conversation.lastMessage = message._id;
  conversation.lastMessageAt = message.createdAt;
  await conversation.save();
  const populated = await message.populate("sender", "name role avatarUrl");
  req.app.get("io")?.to(`conversation:${conversation._id}`).emit("message:new", populated);
  res.status(201).json({ message: populated });
});
