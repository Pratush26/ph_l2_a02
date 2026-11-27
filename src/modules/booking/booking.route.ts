import { Router } from "express";
import { bookingController } from "./booking.controller";

const bookingRouter = Router();

bookingRouter.get("/", bookingController.registerUser);
bookingRouter.post("/", bookingController.loginUser);
bookingRouter.patch("/:id/cancel", bookingController.loginUser);

export default bookingRouter;