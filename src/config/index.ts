import dotenv from "dotenv";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

const config = {
  port: process.env.PORT,
  node_env: process.env.NODE_ENV as string,
  connection_string: process.env.DATABASE_URL as string,
  auth_secret: process.env.JWT_SECRET as string,
  auth_refresh_secret: process.env.JWT_REFRESH_SECRET as string,
  jwt_expires_in: process.env.JWT_EXPIRES_IN,
  origins: process.env.FRONTENDS?.split(",")
};

export default config;