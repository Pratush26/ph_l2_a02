import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/helper/sendResponse";
import AppError from "../../utils/AppError";

// verifyToken guarantees req.user, but never run a query with an undefined id
const getUserId = (req: Request): string => {
  const id = req.user?.id;
  if (!id) throw new AppError(401, "Invalid or expired token.");
  return String(id);
};

const createbooking = async (req: Request, res: Response) => {
  const result = await bookingService.createbooking(req.body, getUserId(req));

  sendResponse(true, 201, res, {
    message: "Tickets booked successfully",
    data: result,
  });
};

const getbookings = async (req: Request, res: Response) => {
  const result = await bookingService.getbookings(getUserId(req));

  sendResponse(true, 200, res, {
    message: "Bookings retrieved successfully",
    data: result,
  });
};

const cancelBooking = async (req: Request<{ id: string }>, res: Response) => {
  const result = await bookingService.cancelBooking(req.params.id,  getUserId(req));

  sendResponse(true, 200, res, {
    message: "Booking cancelled successfully",
    data: result,
  });
};

export const bookingController = {
  createbooking,
  getbookings,
  cancelBooking,
};
