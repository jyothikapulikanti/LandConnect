import mongoose from "mongoose";

const callSessionSchema = new mongoose.Schema({
  caller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },
  mode: { type: String, enum: ["AUDIO", "VIDEO"], required: true },
  status: { type: String, enum: ["RINGING", "ACCEPTED", "REJECTED", "ENDED", "MISSED"], default: "RINGING" },
  startedAt: { type: Date, default: Date.now },
  endedAt: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model("CallSession", callSessionSchema);
