
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://studyflow-owvkwh8ci-vgp7.vercel.app"
  ],
  credentials: true
}));

app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("StudyFlow API is running successfully!");
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/sessions", sessionRoutes);

// Database connection
const startServer = async () => {
    try {
        if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
            throw new Error("MONGO_URI or JWT_SECRET is missing in .env");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`StudyFlow server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("Server Error:", error.message);
    }
};

startServer();
