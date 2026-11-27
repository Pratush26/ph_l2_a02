import express, {
  type Application
} from "express";
import cors from "cors";
import config from "./config";
import cookieParser from "cookie-parser";
import authRouter from "./modules/auth/auth.route";
import globalErrorHandler from "./middleware/globalErrorHandler";

const app: Application = express();
const corsOptions = {
  origin: config.origins,
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send({ message: "Event Hive is Running" });
});

app.use("/api/v1/auth", authRouter);

app.use(globalErrorHandler);

export default app