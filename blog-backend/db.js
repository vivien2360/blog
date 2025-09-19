import { Sequelize } from "sequelize";

const sequelize = new Sequelize("blog_app", "root", "vivien@2005", {
  host: "localhost",
  dialect: "mysql",
  logging: false,
});

export default sequelize;
