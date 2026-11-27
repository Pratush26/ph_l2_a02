import type { Request, Response } from "express";
import { authService } from "./auth.service";
import config from "../../config";
import sendResponse from "../../utils/helper/sendResponse";

const registerUser = async (req: Request, res: Response) => {
  const result = await authService.registerUser(req.body);

  sendResponse(true, 201, res, {
    message: "User registered successfully",
    data: result,
  });
};

const loginUser = async (req: Request, res: Response) => {
  const result = await authService.loginUser(req.body);

  res.cookie("refreshToken", result.refreshToken, {
    secure: config.node_env?.toLowerCase() === "production",
    httpOnly: true,
    sameSite: "none",
    path: "/",
  });

  sendResponse(true, 200, res, {
    message: "Login successful",
    data: { token: result.token, user: result.user },
  });
};

export const authController = {
  registerUser,
  loginUser,
};
