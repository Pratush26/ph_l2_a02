import type { Pool, PoolClient } from "pg";
import { pool } from "../../config/db";
import type { TCreateBooking, TUpdateBooking } from "./booking.schema";

type DbExecutor = Pool | PoolClient;

// Atomically decrements seats only if enough are available (prevents overselling).
const reserveSeats = async (
  event_id: string,
  attendee_id: string,
  tickets_booked: number,
  db: DbExecutor = pool,
) => {
  const result = await db.query(
    `
    UPDATE events
    SET available_seats = available_seats - $1
    WHERE id = $2 AND available_seats >= $1 AND organizer_id != $3
    RETURNING id, price, available_seats
    `,
    [tickets_booked, event_id, attendee_id],
  );
  return result;
};

const eventExists = async (event_id: string, db: DbExecutor = pool) => {
  const result = await db.query(`SELECT * FROM events WHERE id = $1`, [
    event_id,
  ]);
  return result;
};

const createbooking = async (
  payload: TCreateBooking,
  db: DbExecutor = pool,
) => {
  const { event_id, tickets_booked, attendee_id, total_price } = payload;

  const result = await db.query(
    `
    INSERT INTO bookings 
    (event_id, tickets_booked, attendee_id, total_price, status)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
    `,
    [event_id, tickets_booked, attendee_id, total_price, "confirmed"],
  );

  return result;
};

const getBookingByAttendeeId = async (id: string) => {
  const result = await pool.query(
    `SELECT
      b.*,
      e.id,
      e.title,
      e.location,
      e.date
    FROM bookings b
    INNER JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1`,
    [id],
  );

  return result.rows;
};

const cancelBooking = async (id: string) => {
  const result = await pool.query(
    `
      UPDATE events
      SET status = "cancelled"
      WHERE id = $1
      RETURNING *
    `,
    [id],
  );

  return result;
};

export const bookingRepository = {
  reserveSeats,
  eventExists,
  createbooking,
  getbookingByAttendeeId,
  cancelBooking,
};
