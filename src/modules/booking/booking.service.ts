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

    // 1. Event must exist (row is locked until COMMIT/ROLLBACK)
    const eventResult = await bookingRepository.lockEventForBooking(
      event_id,
      client,
    );
    const event = eventResult.rows[0];
    if (!event) throw new AppError(404, "Event not found!");

    // 2. Organizers cannot book their own events
    if (event.organizer_id === attendee_id) {
      throw new AppError(403, "Organizers cannot book their own events!");
    }

    // 3. Event must not have started yet
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, "Cannot book an event that has already started!");
    }

    // 4. Enough seats must be available
    if (event.available_seats < tickets_booked) {
      throw new AppError(
        400,
        event.available_seats === 0
          ? "Event is sold out!"
          : `Insufficient seats! Only ${event.available_seats} seat(s) available.`,
      );
    }

    // 5 & 6. Decrement seats, insert booking with total_price = price * tickets
    await bookingRepository.decrementSeats(event_id, tickets_booked, client);
    const result = await bookingRepository.createbooking(
      { event_id, tickets_booked, attendee_id, price: event.price },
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
    if (new Date(booking.event_date).getTime() <= Date.now()) {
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
