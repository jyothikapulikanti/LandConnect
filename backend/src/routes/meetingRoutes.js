import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { createMeeting, listMeetings } from "../controllers/meetingController.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.use(authenticate);
router.get("/", asyncHandler(listMeetings));
router.post("/", asyncHandler(createMeeting));
export default router;
