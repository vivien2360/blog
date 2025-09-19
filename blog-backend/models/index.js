import { DataTypes } from "sequelize";
import sequelize from "../db.js";

// Define User model
export const User = sequelize.define("User", {
  name: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  email: { 
    type: DataTypes.STRING, 
    allowNull: false,
    unique: true 
  },
  password: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  bio: { 
    type: DataTypes.TEXT 
  },
  profession: { 
    type: DataTypes.STRING 
  },
  dob: { 
    type: DataTypes.DATE 
  },
  profileImage: { 
    type: DataTypes.STRING 
  }
});

// Define Post model
export const Post = sequelize.define("Post", {
  title: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  content: { 
    type: DataTypes.TEXT, 
    allowNull: false 
  },
  image: { 
    type: DataTypes.STRING 
  },
  likes: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  dislikes: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
});

// Define Comment model
export const Comment = sequelize.define("Comment", {
  text: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  likes: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  dislikes: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
});

// Define relationships
User.hasMany(Post, { foreignKey: 'userId' });
Post.belongsTo(User, { as: 'author', foreignKey: 'userId' });

User.hasMany(Comment, { foreignKey: 'userId' });
Comment.belongsTo(User, { as: 'author', foreignKey: 'userId' });

Post.hasMany(Comment, { foreignKey: 'postId' });
Comment.belongsTo(Post, { foreignKey: 'postId' });

// Export models
export { sequelize };
export default { User, Post, Comment };