import { Router } from "express";
import { login, me, register } from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, asyncHandler(me));
export default router;
