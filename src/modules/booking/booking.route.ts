import { Router } from "express";
import { bookingController } from "./booking.controller";
import validateParamId from "../../middleware/uuidValidator";
import { authMiddleware } from "../../middleware/authVerifier";

const bookingRouter = Router();

bookingRouter.get("/", bookingController.createbooking);
bookingRouter.post("/", authMiddleware.authorizedRoles("attendee_id") bookingController.loginUser);
bookingRouter.patch("/:id/cancel", authMiddleware.verifyToken, validateParamId, bookingController.loginUser);

export default bookingRouter;