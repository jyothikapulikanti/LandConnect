import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Authentication required" });
  let payload;
  try { payload = jwt.verify(token, env.jwtSecret); }
  catch { return res.status(401).json({ message: "Session expired or invalid token" }); }
  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) return res.status(401).json({ message: "Account unavailable" });
  req.user = user;
  next();
});

export const allowRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ message: "You do not have permission to perform this action" });
  next();
};
