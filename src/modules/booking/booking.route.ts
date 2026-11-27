import { Router } from "express";
import { bookingController } from "./booking.controller";
import validateParamId from "../../middleware/uuidValidator";
import { authMiddleware } from "../../middleware/authVerifier";

const bookingRouter = Router();

bookingRouter.post(
  "/",
  authMiddleware.verifyToken,
  bookingController.createbooking,
);

bookingRouter.get(
  "/",
  authMiddleware.verifyToken,
  bookingController.getbookings,
);
// TODO: replace with a dedicated cancelBooking controller
bookingRouter.patch(
  "/:id/cancel",
  authMiddleware.authorizedRoles("attendee"),
  validateParamId,
  bookingController.updatebooking,
);

export default bookingRouter;
