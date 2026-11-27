import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";


const validateParamId = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { id } = req.params;

  if (!id || typeof id !== "string") {
    throw new AppError(400, "Invalid ID parameter!");
  }

  next();
};

export default validateParamId;