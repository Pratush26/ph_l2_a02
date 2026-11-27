import type { NextFunction, Request, RequestHandler, Response } from "express";
import { jwtHelper } from "../utils/helper/tokenModifiers";
import type { JwtPayload } from "jsonwebtoken";
import AppError from "../utils/AppError";

const verifyToken: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader?.split(" ")[1] : authHeader;
  if (!authHeader || !token) {
    throw new Error("Access Denied! Token not found!");
  }

  try {
    const decoded = jwtHelper.verifyToken(token);
    req.user = decoded as JwtPayload;
    next();
  } catch {
    throw new Error("Invalid or expired token.");
  }
};

const authorizedRoles = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden Access!");
    }
    next();
  };
};

export const authMiddleware = { verifyToken, authorizedRoles };
