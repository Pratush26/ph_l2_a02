import express, {
  type Application
} from "express";
import cors from "cors";
import config from "./config";
import cookieParser from "cookie-parser";
import authRouter from "./modules/auth/auth.route";
import globalErrorHandler from "./middleware/globalErrorHandler";
import eventRouter from "./modules/event/event.route";
import bookingRouter from "./modules/booking/booking.route";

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
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

// Unknown routes -> JSON 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use(globalErrorHandler);

export default app