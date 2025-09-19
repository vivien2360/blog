import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { sequelize } from "./models/index.js";
import postsRoutes from "./routes/posts.js";
import authRoutes from "./routes/auth.js";

const app = express();
app.use(cors());
app.use(express.json());

// --- Setup static folder for uploads ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "uploads");

// Create uploads folder if it doesn't exist
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve static files with proper headers
app.use("/uploads", express.static(uploadsDir, {
  setHeaders: (res, path) => {
    // Set proper cache headers
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
}));

// --- Routes ---
app.use("/api/auth", authRoutes);
app.use("/api/posts", postsRoutes);

// --- 404 handler ---
app.use((req, res, next) => {
  res.status(404).json({ message: "API endpoint not found" });
});

// --- Error handler ---
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error" });
});

// --- Start server ---
const startServer = async () => {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    // Create tables if they don't exist (won't drop existing data)
    await sequelize.sync({ force: false });
    console.log("Database tables created successfully");
    
    app.listen(5000, () => console.log("Server running on port 5000"));
  } catch (err) {
    console.error("Database connection error:", err);
    console.error(err.original || err);
    process.exit(1);
  }
};

// Add global error handler for unhandled promises
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

startServer();
