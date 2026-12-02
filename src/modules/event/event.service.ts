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
  // 404 -> 403 -> 400, as the spec requires
  const event = await getEventById(id);
  if (organizer_id !== event.organizer_id) {
    throw new AppError(403, "You can only update your own events!");
  }

  const validatedPayload = UpdateEventSchema.parse(payload ?? {});

  const ticketsSold = event.total_seats - event.available_seats;
  if (
    validatedPayload.total_seats !== undefined &&
    validatedPayload.total_seats < ticketsSold
  ) {
    throw new AppError(
      400,
      `total_seats cannot be lower than tickets already sold (${ticketsSold})`,
    );
  }

  const result = await eventRepository.updateEvent({
    id,
    payload: validatedPayload,
  });

  // Seats were sold between the check and the update
  if (!result.rowCount) {
    throw new AppError(
      400,
      "total_seats cannot be lower than tickets already sold",
    );
  }
  return result.rows[0];
};

const deleteEvent = async (id: string, organizer_id: string) => {
  const event = await getEventById(id);
  if (organizer_id !== event.organizer_id) {
    throw new AppError(403, "You can only delete your own events!");
  }

  if (await eventRepository.hasConfirmedBookings(id)) {
    throw new AppError(
      400,
      "Cannot delete an event that has confirmed bookings!",
    );
  }

  await eventRepository.deleteEvent(id);
  return null;
};

export const eventService = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
