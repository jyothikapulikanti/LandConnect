import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
export function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}
