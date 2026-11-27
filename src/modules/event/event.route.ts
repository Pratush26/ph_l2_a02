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
eventRouter.post("/", eventController.loginUser);

export default eventRouter;
