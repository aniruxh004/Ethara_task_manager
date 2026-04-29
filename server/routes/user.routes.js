import express from "express";
import User from "../models/User.js";
import { protect, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.get("/members", protect, requireRole("admin"), async (req, res, next) => {
  try {
    const members = await User.find({ role: "member" }).sort({ name: 1 }).select("-password");
    res.json(members);
  } catch (error) {
    next(error);
  }
});

export default router;
