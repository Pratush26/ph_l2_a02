import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/helper/sendResponse";

const createbooking = async (req: Request, res: Response) => {
  const result = await bookingService.createbooking(req.body, req?.user?.id);

  sendResponse(true, 201, res, {
    message: "booking created successfully",
    data: result,
  });
};

const getbookings = async (req: Request, res: Response) => {
  const result = await bookingService.getbookings(req?.user?.id);

  sendResponse(true, 200, res, {
    message: "bookings retrieved successfully",
    data: result,
  });
};

const cancelBooking = async (req: Request<{ id: string }>, res: Response) => {
  const result = await bookingService.cancelBooking(req.params.id,  req?.user?.id);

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
