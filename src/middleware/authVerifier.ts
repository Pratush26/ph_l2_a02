import type { NextFunction, Request, RequestHandler, Response } from "express";
import { jwtHelper } from "../utils/helper/tokenModifiers";
import type { JwtPayload } from "jsonwebtoken";
import AppError from "../utils/AppError";

const verifyToken: RequestHandler = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    if (!token) {
      throw new AppError(401, "Access Denied! Token not found!");
    }

    const decoded = await jwtHelper.verifyToken(token);
    req.user = decoded as JwtPayload;

    next();
  } catch (error) {
    next(
      error instanceof AppError
        ? error
        : new AppError(401, "Invalid or expired token."),
    );
  }
};

const authorizedRoles = (...roles: string[]): RequestHandler => {
  return (req, res, next) => {
    verifyToken(req, res, (err?: any) => {
      if (err) return next(err);

      if (!req.user || !roles.includes(req.user.role)) {
        return next(new AppError(403, "Forbidden Access!"));
      }

      next();
    });
  };
};

export const authMiddleware = { verifyToken, authorizedRoles };
