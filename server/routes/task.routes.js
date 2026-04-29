import express from "express";
import Task from "../models/Task.js";
import User from "../models/User.js";
import { protect, requireRole } from "../middleware/auth.js";
import { uploadProof } from "../middleware/upload.js";

const router = express.Router();

const populateTask = (query) => query.populate("assignedTo", "name email").populate("assignedBy", "name email");

router.get("/", protect, async (req, res, next) => {
  try {
    const filter = req.user.role === "admin" ? {} : { assignedTo: req.user._id };
    await Task.updateMany({ ...filter, status: { $in: ["assigned", "rejected"] }, deadline: { $lt: new Date() } }, { status: "overdue" });
    const tasks = await populateTask(Task.find(filter).sort({ createdAt: -1 }));
    res.json(tasks);
  } catch (error) {
    next(error);
  }
});

router.get("/:id/proof", protect, async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).select("+proofImage.data");
    if (!task || !task.proofImage?.data) return res.status(404).json({ message: "Proof image not found" });
    if (req.user.role !== "admin" && task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }
    res.set("Content-Type", task.proofImage.contentType);
    res.send(task.proofImage.data);
  } catch (error) {
    next(error);
  }
});

router.post("/", protect, requireRole("admin"), async (req, res, next) => {
  try {
    const { title, description, assignedTo, deadline } = req.body;
    if (!title || !description || !assignedTo || !deadline) {
      return res.status(400).json({ message: "All task fields are required" });
    }
    if (new Date(deadline) <= new Date()) {
      return res.status(400).json({ message: "Deadline must be in the future" });
    }
    const member = await User.findOne({ _id: assignedTo, role: "member" });
    if (!member) return res.status(400).json({ message: "Assigned member was not found" });
    const task = await Task.create({ title, description, assignedTo, deadline, assignedBy: req.user._id });
    const populated = await populateTask(Task.findById(task._id));
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
});

router.post("/:id/submit", protect, requireRole("member"), uploadProof.single("proof"), async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "This task is not assigned to you" });
    }
    if (!["assigned", "rejected", "overdue"].includes(task.status)) {
      return res.status(400).json({ message: "Task cannot be submitted now" });
    }
    if (new Date(task.deadline) < new Date()) {
      task.status = "overdue";
      await task.save();
      return res.status(400).json({ message: "Deadline has passed" });
    }
    if (!req.file) return res.status(400).json({ message: "Proof image is required" });
    task.proofImage = {
      data: req.file.buffer,
      contentType: req.file.mimetype,
      originalName: req.file.originalname
    };
    task.submittedAt = new Date();
    task.status = "submitted";
    task.adminNote = "";
    await task.save();
    const populated = await populateTask(Task.findById(task._id));
    res.json(populated);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/verify", protect, requireRole("admin"), async (req, res, next) => {
  try {
    const { decision, adminNote } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.status !== "submitted") {
      return res.status(400).json({ message: "Only submitted tasks can be verified" });
    }
    if (!["approved", "rejected"].includes(decision)) {
      return res.status(400).json({ message: "Decision must be approved or rejected" });
    }
    task.status = decision;
    task.verifiedAt = new Date();
    task.adminNote = adminNote || "";
    await task.save();
    const populated = await populateTask(Task.findById(task._id));
    res.json(populated);
  } catch (error) {
    next(error);
  }
});

export default router;
