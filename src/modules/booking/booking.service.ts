import { bookingRepository } from "./booking.repository";
import AppError from "../../utils/AppError";
import { CreateBookingSchema } from "./booking.schema";
import { pool } from "../../config/db";

const createbooking = async (payload: unknown, attendee_id: string) => {
  // Validate before touching the database
  const { event_id, tickets_booked } = CreateBookingSchema.parse(payload);

  // Use a single client so all queries run in the same transaction
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Atomically reserve seats (fails if not enough are available)
    const seatResult = await bookingRepository.reserveSeats(
      event_id,
      attendee_id,
      tickets_booked,
      client,
    );

    if (!seatResult.rowCount) {
      // Find out WHY the reservation failed
      const eventResult = await bookingRepository.eventExists(event_id, client);
      const existing = eventResult.rows[0];

      if (!existing) throw new AppError(404, "Event not found!");
      if (existing.organizer_id === attendee_id) {
        throw new AppError(403, "Organizers cannot book their own events!");
      }
      throw new AppError(400, "Not enough available seats!");
    }
    const event = seatResult.rows[0];

    // pg returns NUMERIC columns as strings
    const total_price = Number(event.price) * tickets_booked;
    const result = await bookingRepository.createbooking(
      { event_id, tickets_booked, total_price, attendee_id },
      client,
    );

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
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
