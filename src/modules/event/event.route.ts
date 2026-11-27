import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middleware/authVerifier";

const eventRouter = Router();

eventRouter.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  eventController.registerUser,
);
eventRouter.get("/", eventController.loginUser);
eventRouter.get("/:id", eventController.loginUser);
eventRouter.patch("/:id", eventController.loginUser);
eventRouter.delete("/:id", eventController.loginUser);

export default eventRouter;