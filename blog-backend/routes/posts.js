import express from "express";
import { Post, Comment, User } from "../models/index.js";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";

const JWT_SECRET = "your_jwt_secret";

const router = express.Router();

// Setup multer for image upload
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "../uploads");

// Ensure uploads directory exists
import fs from "fs";
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    // Create a safe filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  // Accept images only
  if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/i)) {
    return cb(new Error('Only image files are allowed!'), false);
  }
  cb(null, true);
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Middleware to verify JWT
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Unauthorized" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// Get all posts
router.get("/", async (req, res) => {
  try {
    const posts = await Post.findAll({
      include: [
        {
          model: Comment,
          attributes: ['id', 'text', 'likes', 'dislikes', 'createdAt', 'userId'],
          include: [{
            model: User,
            as: 'author',
            attributes: ['id', 'name']
          }]
        },
        {
          model: User,
          as: 'author',
          attributes: ['id', 'name', 'profileImage']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    const data = posts.map(p => ({
      id: p.id,
      title: p.title,
      content: p.content,
      image: p.image ? `/uploads/${p.image}` : null,
      author: p.author ? p.author.name : 'Anonymous',
      authorImage: p.author?.profileImage ? `/uploads/profiles/${p.author.profileImage}` : null,
      date: p.createdAt,
      likes: p.likes || 0,
      dislikes: p.dislikes || 0,
      comments: (p.Comments || []).map(c => ({
        ...c.toJSON(),
        author: c.author ? c.author.name : 'Anonymous'
      }))
    }));
    
    res.json(data);
  } catch (err) {
    console.error('Error fetching posts:', err);
    res.status(500).json({ message: err.message });
  }
});

// Create new post
router.post("/", async (req, res) => {
  try {
    // Check for authentication token
    let userId = null;
    const token = req.headers.authorization?.split(" ")[1];
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        userId = decoded.id;
      } catch (err) {
        // Invalid token, but we'll still allow posting as anonymous
        console.warn("Invalid token:", err);
      }
    }

    upload.single("image")(req, res, async (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ message: 'File is too large. Max size is 5MB.' });
        }
        return res.status(400).json({ message: err.message });
      } else if (err) {
        return res.status(400).json({ message: err.message });
      }

      try {
        const { title, content } = req.body;
        
        if (!title || !content) {
          return res.status(400).json({ message: 'Title and content are required' });
        }

        let authorName = 'Anonymous';
        if (userId) {
          // If authenticated, get user's name
          const user = await User.findByPk(userId);
          if (user) {
            authorName = user.name;
          }
        } else if (req.body.authorName) {
          // If anonymous but provided a name
          authorName = req.body.authorName.trim();
        }

        const post = await Post.create({ 
          title: title.trim(), 
          content: content.trim(), 
          image: req.file ? req.file.filename : null,
          userId: userId,
          author: authorName
        });

        // Return the full post data including author information
        const postWithAuthor = await Post.findByPk(post.id, {
          include: [{
            model: User,
            as: 'author',
            attributes: ['id', 'name', 'email']
          }]
        });

        res.json({
          ...postWithAuthor.toJSON(),
          image: postWithAuthor.image ? `/uploads/${postWithAuthor.image}` : null
        });
      } catch (err) {
        console.error('Database error:', err);
        res.status(500).json({ message: 'Failed to create post' });
      }
    });
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete post
router.delete("/:id", async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    await post.destroy();
    res.json({ message: "Post deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Like a post
router.post("/:id/like", async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    
    post.likes = (post.likes || 0) + 1;
    await post.save();
    
    res.json({ likes: post.likes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Dislike a post
router.post("/:id/dislike", async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    
    post.dislikes = (post.dislikes || 0) + 1;
    await post.save();
    
    res.json({ dislikes: post.dislikes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add a comment to a post
router.post("/:id/comments", async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const { text } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({ message: "Comment text is required" });
    }

    const comment = await Comment.create({
      text: text.trim(),
      postId: post.id,
    });

    res.json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get comments for a post
router.get("/:id/comments", async (req, res) => {
  try {
    const comments = await Comment.findAll({
      where: { postId: req.params.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Like a comment
router.post("/:postId/comments/:commentId/like", async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });
    
    comment.likes = (comment.likes || 0) + 1;
    await comment.save();
    
    res.json({ likes: comment.likes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Dislike a comment
router.post("/:postId/comments/:commentId/dislike", async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });
    
    comment.dislikes = (comment.dislikes || 0) + 1;
    await comment.save();
    
    res.json({ dislikes: comment.dislikes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
