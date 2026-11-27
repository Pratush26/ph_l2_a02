import { eventRepository } from "./event.repository";
import AppError from "../../utils/AppError";
import {
  CreateEventSchema,
  UpdateEventSchema,
  type TPEvent,
  type TUpdateEvent,
} from "./event.schema";

const createEvent = async (payload: unknown, organizer_id: string) => {
  const validatedPayload = CreateEventSchema.parse(payload);

  const result = await eventRepository.createEvent({
    ...validatedPayload,
    organizer_id,
  });

  return result.rows[0];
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
