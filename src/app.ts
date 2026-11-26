import express, {
  type Application
} from "express";
import cors from "cors";
import config from "./config";
import cookieParser from "cookie-parser";
import { Pool } from "pg";
import authRouter from "./modules/auth/auth.route";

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

app.get("/", (req, res) => {
  res.send({ message: "Hello World!" });
});

app.use("/api/v1/auth", authRouter);
export default app