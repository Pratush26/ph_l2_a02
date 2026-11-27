import { bookingRepository } from "./booking.repository";
import AppError from "../../utils/AppError";
import { CreateBookingSchema } from "./booking.schema";
import { pool } from "../../config/db";
import { eventRepository } from "../event/event.repository";
import type { TEvent } from "../event/event.schema";

const createbooking = async (payload: unknown, attendee_id: string) => {
    await pool.query("BEGIN");
    const { event_id, tickets_booked } = CreateBookingSchema.parse(payload);
    const eventResult = await eventRepository.getEventById(event_id);

    if (!eventResult.rowCount) {
      throw new AppError(404, "Event not found!");
    }
    const event: TEvent = eventResult.rows[0];

    // 2. Check available seats
    if (event.available_seats < tickets_booked) {
      throw new AppError(400, "Not enough available seats!");
    }
    const updateAvailableSeat = await eventRepository.updateEvent({id: event_id, payload: {available_seats: event.available_seats - tickets_booked}})
    const total_price = Number(event.price) * tickets_booked;
    const result = await bookingRepository.createbooking({
      event_id,
      tickets_booked,
      total_price,
      attendee_id,
    });

    return result;
};

const getbookings = async (id: string) => {
  const result = await bookingRepository.getbookingByAttendeeId(id);
  return result;
};

const updatebooking = async (
  id: string,
  organizer_id: string,
  payload: unknown,
) => {
  const validatedPayload = UpdatebookingSchema.parse(payload);
  const booking = await getbookingById(id);

  if (organizer_id != booking.organizer_id) {
    throw new AppError(403, "Forbidden Access!");
  }
  const result = await bookingRepository.updatebooking({
    id,
    payload: validatedPayload,
  });
  return result.rows[0];
};

const deletebooking = async (id: string, organizer_id: string) => {
  const booking = await getbookingById(id);
  if (organizer_id != booking.organizer_id) {
    throw new AppError(403, "Forbidden Access!");
  }
  const result = await bookingRepository.getbookingById(id);
  return result.rows[0];
};

export const bookingService = {
  createbooking,
  getbookings,
  getbookingById,
  updatebooking,
  deletebooking,
};
