import { Router } from "express";
import { authenticate, allowRoles } from "../middleware/auth.js";
import { imageUpload } from "../middleware/upload.js";
const router = Router();
router.post("/images", authenticate, allowRoles("SELLER", "BROKER"), imageUpload.array("images", 6), (req, res) => {
  const files = req.files || [];
  const base = `${req.protocol}://${req.get("host")}`;
  res.status(201).json({ images: files.map(file => `${base}/uploads/${file.filename}`) });
});
export default router;
