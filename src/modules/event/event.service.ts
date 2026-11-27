import { eventRepository } from "./event.repository";
import AppError from "../../utils/AppError";
import {
  CreateEventSchema,
  UpdateEventSchema,
  type TPEvent,
} from "./event.schema";

const createEvent = async (payload: unknown, organizer_id: string) => {
  const validatedPayload = CreateEventSchema.parse(payload);

  const result = await eventRepository.createEvent({
    ...validatedPayload,
    organizer_id,
  });

  return result;
};

const getEvents = async (search?: string) => {
  const result = await eventRepository.getEvents(search);
  return result;
};

const getEventById = async (id: string): Promise<TPEvent> => {
  const result = await eventRepository.getEventById(id);
  if (!result.rowCount) {
    throw new AppError(404, "Event not found!");
  }
  return result.rows[0];
};

const updateEvent = async (
  id: string,
  organizer_id: string,
  payload: unknown,
) => {
  const validatedPayload = UpdateEventSchema.parse(payload);
  const event = await getEventById(id);

  if (organizer_id != event.organizer_id) {
    throw new AppError(403, "Forbidden Access!");
  }
  if (validatedPayload.total_seats) {
    if(event.total_seats - validatedPayload.total_seats > event.available_seats){
        throw new AppError(400, "Bad Request");
    }
    validatedPayload.available_seats = event.available_seats + (validatedPayload.total_seats - event.total_seats)
  }
  const result = await eventRepository.updateEvent({
    id,
    payload: validatedPayload,
  });
  return result.rows[0];
};

const deleteEvent = async (id: string, organizer_id: string) => {
  const event = await getEventById(id);
  if (organizer_id != event.organizer_id) {
    throw new AppError(403, "Forbidden Access!");
  }
  const confirmedBooking = await eventRepository.getConfirmedBookingsByEvent(id);
  if (!!confirmedBooking) {
    throw new AppError(400, "Bad Request");
  }
  const result = await eventRepository.getEventById(id);
  return result.rows[0];
};

export const eventService = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
