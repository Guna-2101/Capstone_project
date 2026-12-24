
import express from "express";
import StudySession from "../models/StudySession.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// All session routes require authentication
router.use(auth);

// ADD SESSION
router.post("/", async (req, res) => {
    try {
        const {
            subject,
            topic,
            studyDate,
            duration,
            reminderTime
        } = req.body;

        if (!subject || !topic || !studyDate ||
            duration === undefined || !reminderTime) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!Number.isFinite(Number(duration)) ||
            Number(duration) <= 0) {
            return res.status(400).json({
                message: "Duration must be greater than zero"
            });
        }

        const session = await StudySession.create({
            subject,
            topic,
            studyDate,
            duration: Number(duration),
            reminderTime,
            user: req.user.id
        });

        res.status(201).json({
            message: "Study session added successfully",
            session
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// GET ALL SESSIONS
router.get("/", async (req, res) => {
    try {
        const sessions = await StudySession.find({
            user: req.user.id
        }).sort({ studyDate: 1 });

        res.json(sessions);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// UPDATE SESSION
router.put("/:id", async (req, res) => {
    try {
        const allowed = [
            "subject",
            "topic",
            "studyDate",
            "duration",
            "reminderTime",
            "status"
        ];

        const updates = {};

        allowed.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (updates.status &&
            !["Pending", "Completed"].includes(updates.status)) {
            return res.status(400).json({
                message: "Invalid session status"
            });
        }

        if (updates.duration !== undefined &&
            (!Number.isFinite(Number(updates.duration)) ||
            Number(updates.duration) <= 0)) {
            return res.status(400).json({
                message: "Invalid duration"
            });
        }

        if (updates.duration !== undefined) {
            updates.duration = Number(updates.duration);
        }

        const session = await StudySession.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        res.json({
            message: "Session updated successfully",
            session
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// DELETE SESSION
router.delete("/:id", async (req, res) => {
    try {
        const session = await StudySession.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        res.json({
            message: "Session deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

export default router;
