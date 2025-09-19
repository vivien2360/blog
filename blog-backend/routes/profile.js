import express from "express";
import User from "../models/user.js";
import multer from "multer";
import path from "path";

const router = express.Router();

// Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// Update profile
router.post("/", upload.single("profileImage"), async (req, res) => {
  try {
    const userId = req.headers.authorization ? parseInt(req.headers.authorization.split(" ")[1]) : null;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { name, bio, profession, dob } = req.body;
    user.name = name ?? user.name;
    user.bio = bio ?? user.bio;
    user.profession = profession ?? user.profession;
    user.dob = dob ?? user.dob;

    if (req.file) user.profileImage = req.file.filename;
    await user.save();

    res.json({ profile: user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
