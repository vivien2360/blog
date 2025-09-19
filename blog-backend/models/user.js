import { DataTypes } from "sequelize";
import sequelize from "../db.js";

const User = sequelize.define("User", {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  bio: { type: DataTypes.STRING },
  profession: { type: DataTypes.STRING },
  dob: { type: DataTypes.DATE },
  profileImage: { type: DataTypes.STRING },
}, {});

export default User;
