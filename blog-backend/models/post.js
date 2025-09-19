import { DataTypes } from "sequelize";
import sequelize from "../db.js";
import User from "./user.js";

export const Post = sequelize.define("Post", {
  title: { type: DataTypes.STRING, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
  image: { type: DataTypes.STRING },
  likes: { type: DataTypes.INTEGER, defaultValue: 0 },
  dislikes: { type: DataTypes.INTEGER, defaultValue: 0 },
  author: { type: DataTypes.STRING, defaultValue: 'Anonymous' },
}, {});

Post.belongsTo(User, { as: "author", foreignKey: "userId" });
User.hasMany(Post, { foreignKey: "userId" });

export default Post;
