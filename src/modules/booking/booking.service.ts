import { bookingRepository } from "./booking.repository";
import AppError from "../../utils/AppError";
import { CreateBookingSchema } from "./booking.schema";
import { pool } from "../../config/db";

const createbooking = async (payload: unknown, attendee_id: string) => {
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
  const result = await bookingRepository.getBookingByAttendeeId(id);
  return result;
};

const cancelBooking = async (id: string, user_id: string) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Lock the booking row so two simultaneous cancels can't both return seats
    const bookingResult = await bookingRepository.findBookingForCancel(
      id,
      client,
    );
    const booking = bookingResult.rows[0];

    if (!booking) throw new AppError(404, "Booking not found!");
    if (booking.attendee_id !== user_id) {
      throw new AppError(403, "Forbidden Access!");
    }
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled!");
    }
    if (new Date(booking.event_date) <= new Date()) {
      throw new AppError(
        400,
        "Cannot cancel a booking after the event has started!",
      );
    }

    const result = await bookingRepository.cancelBooking(id, client);
    await bookingRepository.releaseSeats(
      booking.event_id,
      booking.tickets_booked,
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

export const bookingService = {
  createbooking,
  getbookings,
  cancelBooking,
};
