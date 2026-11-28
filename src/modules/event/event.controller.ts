import type { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/helper/sendResponse";

const createEvent = async (req: Request, res: Response) => {
  const result = await eventService.createEvent(req.body, req?.user?.id);

  sendResponse(true, 201, res, {
    message: "Event created successfully",
    data: result,
  });
};

const getEvents = async (req: Request, res: Response) => {
  const search =
    typeof req.query.search === "string" ? req.query.search : undefined;
  const result = await eventService.getEvents(search);

  sendResponse(true, 200, res, {
    message: "Events retrieved successfully",
    data: result,
  });
};

const getEventById = async (req: Request<{ id: string }>, res: Response) => {
  const result = await eventService.getEventById(req.params.id);

  sendResponse(true, 200, res, {
    message: "Event retrieved successfully",
    data: result,
  });
};
const updateEvent = async (req: Request<{ id: string }>, res: Response) => {
  const result = await eventService.updateEvent(req.params.id,  req?.user?.id, req.body);

  sendResponse(true, 200, res, {
    message: "Event updated successfully",
    data: result,
  });
};
const deleteEvent = async (req: Request<{ id: string }>, res: Response) => {
  const result = await eventService.deleteEvent(req.params.id,  req?.user?.id);

  sendResponse(true, 200, res, {
    message: "Event deleted successfully",
    data: result,
  });
};

export const eventController = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
