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
  const result = await bookingService.getbookings(req.body);

  sendResponse(true, 200, res, {
    message: "bookings retrieved successfully",
    data: result,
  });
};

const getbookingById = async (req: Request<{ id: string }>, res: Response) => {
  const result = await bookingService.getbookingById(req.params.id);

  sendResponse(true, 200, res, {
    message: "booking retrieved successfully",
    data: result,
  });
};
const updatebooking = async (req: Request<{ id: string }>, res: Response) => {
  const result = await bookingService.updatebooking(req.params.id,  req?.user?.id, req.body);

  sendResponse(true, 200, res, {
    message: "booking retrieved successfully",
    data: result,
  });
};
const deletebooking = async (req: Request<{ id: string }>, res: Response) => {
  const result = await bookingService.deletebooking(req.params.id,  req?.user?.id);

  sendResponse(true, 200, res, {
    message: "booking retrieved successfully",
    data: result,
  });
};

export const bookingController = {
  createbooking,
  getbookings,
  getbookingById,
  updatebooking,
  deletebooking,
};
