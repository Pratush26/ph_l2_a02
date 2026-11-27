import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import config from "../config";
import sendResponse from "../utils/helper/sendResponse";

// Express needs all 4 params to treat this as an error handler, even if `next` is unused.
const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let statusCode: number = err.statusCode ?? 500;
  let message: string = err.message || "Internal Server Error";
  let error: unknown = err;

  if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";
    error = err.issues;
  } else if (err.code === "23505") {
    // Postgres unique violation
    statusCode = 409;
    message = "Email already exists";
  }

  if (statusCode >= 500) console.error(err);

  sendResponse(false, statusCode, res, {
    message,
    error: config.node_env?.toLowerCase() === "production" ? undefined : error,
  });
};

export default globalErrorHandler;
