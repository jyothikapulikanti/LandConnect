import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["BUYER", "SELLER", "BROKER"], required: true },
  avatarUrl: { type: String, default: "" },
  bio: { type: String, maxlength: 300, default: "" },
  isActive: { type: Boolean, default: true, index: true },
  lastSeenAt: { type: Date, default: null }
}, { timestamps: true, toJSON: { transform(_doc, ret) { delete ret.passwordHash; delete ret.__v; return ret; } } });

export default mongoose.model("User", userSchema);
