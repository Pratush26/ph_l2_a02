import express, {
  type Application
} from "express";
import cors from "cors";
import config from "./config";
import cookieParser from "cookie-parser";
import { Pool } from "pg";

const app: Application = express();
const corsOptions = {
  origin: config.origins,
  optionsSuccessStatus: 200,
};
export const pool = new Pool({ connectionString: config.connection_string });

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

export default app