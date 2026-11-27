import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middleware/authVerifier";
import validateParamId from "../../middleware/uuidValidator";

const eventRouter = Router();

eventRouter.post(
  "/",
  authMiddleware.authorizedRoles("organizer"),
  eventController.createEvent,
);
eventRouter.get("/", eventController.getEvents);

eventRouter.get("/:id", validateParamId, eventController.getEventById);

eventRouter.patch(
  "/:id",
  authMiddleware.authorizedRoles("organizer"),
  validateParamId,
  eventController.updateEvent,
);
eventRouter.delete(
  "/:id",
  authMiddleware.authorizedRoles("organizer"),
  validateParamId,
  eventController.deleteEvent,
);

export default eventRouter;
