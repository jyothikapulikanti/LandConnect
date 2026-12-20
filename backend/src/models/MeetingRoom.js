import mongoose from "mongoose";

const meetingRoomSchema = new mongoose.Schema({
  conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, trim: true, maxlength: 120, default: "LandConnect meeting" },
  scheduledAt: { type: Date, default: null },
  status: { type: String, enum: ["SCHEDULED", "ACTIVE", "ENDED"], default: "SCHEDULED" },
  roomCode: { type: String, required: true, unique: true }
}, { timestamps: true });
export default mongoose.model("MeetingRoom", meetingRoomSchema);
