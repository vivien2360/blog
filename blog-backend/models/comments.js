// models/comment.js
import { DataTypes } from "sequelize";
import sequelize from "../db.js";
import User from "./user.js";
import Post from "./post.js";

const Comment = sequelize.define("Comment", {
  text: DataTypes.TEXT,
  likes: { type: DataTypes.INTEGER, defaultValue: 0 },
  dislikes: { type: DataTypes.INTEGER, defaultValue: 0 },
});

// Relations
Comment.belongsTo(User, { foreignKey: "authorId", as: "author" });
Comment.belongsTo(Post, { foreignKey: "postId", as: "post" });

export default Comment;
