import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import CallSession from "../models/CallSession.js";
import Message from "../models/Message.js";

export function configureSockets(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));
      const payload = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(payload.sub);
      if (!user || !user.isActive) return next(new Error("Unauthorized"));
      socket.user = user;
      next();
    } catch { next(new Error("Invalid session")); }
  });

  io.on("connection", socket => {
    const userRoom = `user:${socket.user.id}`;
    socket.join(userRoom);
    socket.emit("connection:ready", { userId: socket.user.id });

    socket.on("conversation:join", async ({ conversationId } = {}, ack = () => {}) => {
      try {
        const conversation = await Conversation.findOne({ _id: conversationId, participants: socket.user._id });
        if (!conversation) return ack({ ok: false, message: "Conversation not found" });
        socket.join(`conversation:${conversationId}`);
        ack({ ok: true });
      } catch { ack({ ok: false, message: "Unable to join conversation" }); }
    });

    socket.on("message:send", async ({ conversationId, text } = {}, ack = () => {}) => {
      try {
        const clean = typeof text === "string" ? text.trim() : "";
        if (!clean || clean.length > 4000) return ack({ ok: false, message: "Invalid message" });
        const conversation = await Conversation.findOne({ _id: conversationId, participants: socket.user._id });
        if (!conversation) return ack({ ok: false, message: "Conversation not found" });
        const message = await Message.create({ conversation: conversation._id, sender: socket.user._id, text: clean, readBy: [socket.user._id] });
        conversation.lastMessage = message._id;
        conversation.lastMessageAt = message.createdAt;
        await conversation.save();
        const populated = await message.populate("sender", "name role avatarUrl");
        io.to(`conversation:${conversationId}`).emit("message:new", populated);
        ack({ ok: true, message: populated });
      } catch { ack({ ok: false, message: "Message could not be sent" }); }
    });

    socket.on("call:signal", async ({ callId, type, payload } = {}, ack = () => {}) => {
      try {
        const allowed = ["offer", "answer", "ice-candidate", "ringing", "accepted", "rejected", "ended"];
        if (!allowed.includes(type)) return ack?.({ ok: false, message: "Unsupported signal" });
        const call = await CallSession.findById(callId);
        if (!call || ![String(call.caller), String(call.recipient)].includes(String(socket.user._id))) {
          return ack?.({ ok: false, message: "Call not found" });
        }
        const isCaller = String(call.caller) === String(socket.user._id);
        const isRecipient = String(call.recipient) === String(socket.user._id);
        const callerOnly = ["ringing", "offer"].includes(type);
        const recipientOnly = ["accepted", "rejected", "answer"].includes(type);

        if (callerOnly && !isCaller) return ack?.({ ok: false, message: "Only the caller can send this signal" });
        if (recipientOnly && !isRecipient) return ack?.({ ok: false, message: "Only the recipient can send this signal" });
        if (["ENDED", "REJECTED", "MISSED"].includes(call.status) && !["ended", "rejected"].includes(type)) {
          return ack?.({ ok: false, message: "Call has already finished" });
        }

        const otherId = isCaller ? call.recipient : call.caller;
        io.to(`user:${otherId}`).emit("call:signal", { callId, type, payload, from: socket.user.id });
        ack?.({ ok: true });
      } catch { ack?.({ ok: false, message: "Signal could not be delivered" }); }
    });

    socket.on("disconnect", () => {});
  });
}
