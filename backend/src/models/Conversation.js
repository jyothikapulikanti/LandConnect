import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
  listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", default: null },
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: "Message", default: null },
  lastMessageAt: { type: Date, default: Date.now },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

conversationSchema.index({ participants: 1, lastMessageAt: -1 });
export default mongoose.model("Conversation", conversationSchema);
