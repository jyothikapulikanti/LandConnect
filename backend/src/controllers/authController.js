import bcrypt from "bcryptjs";
import { z } from "zod";
import User from "../models/User.js";
import { signAccessToken } from "../utils/tokens.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(72),
  role: z.enum(["BUYER", "SELLER", "BROKER"])
});
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1).max(72) });

export const register = asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Please check your registration details", errors: parsed.error.flatten() });
  const { name, email, password, role } = parsed.data;
  const exists = await User.exists({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ message: "An account with this email already exists" });
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash, role });
  return res.status(201).json({ token: signAccessToken(user), user });
});

export const login = asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Enter a valid email and password" });
  const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select("+passwordHash");
  if (!user || !user.isActive || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return res.status(401).json({ message: "Email or password is incorrect" });
  }
  user.lastSeenAt = new Date();
  await user.save();
  return res.json({ token: signAccessToken(user), user });
});

export const me = asyncHandler(async (req, res) => res.json({ user: req.user }));
