import type { Pool, PoolClient } from "pg";
import { pool } from "../../config/db";

type DbExecutor = Pool | PoolClient;

// Locks the event row for the rest of the transaction so concurrent bookings
// can't oversell; returns the fields needed for the business-rule checks.
const lockEventForBooking = async (event_id: string, db: DbExecutor = pool) => {
  const result = await db.query(
    `
    SELECT id, organizer_id, date, available_seats, price
    FROM events
    WHERE id = $1
    FOR UPDATE
    `,
    [event_id],
  );
  return result;
};

const decrementSeats = async (
  event_id: string,
  tickets_booked: number,
  db: DbExecutor = pool,
) => {
  const result = await db.query(
    `
    UPDATE events
    SET available_seats = available_seats - $1
    WHERE id = $2 AND available_seats >= $1
    RETURNING id
    `,
    [tickets_booked, event_id],
  );
  return result;
};

const createbooking = async (
  payload: {
    event_id: string;
    tickets_booked: number;
    attendee_id: string;
    price: string;
  },
  db: DbExecutor = pool,
) => {
  const { event_id, tickets_booked, attendee_id, price } = payload;

  // total_price = price * tickets_booked, computed as NUMERIC (no float error)
  const result = await db.query(
    `
    INSERT INTO bookings
    (event_id, tickets_booked, attendee_id, total_price, status)
    VALUES ($1, $2::int, $3, $4::numeric * $2::int, 'confirmed')
    RETURNING *
    `,
    [event_id, tickets_booked, attendee_id, price],
  );

  return result;
};

const getBookingByAttendeeId = async (id: string) => {
  const result = await pool.query(
    `
    SELECT
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event
    FROM bookings b
    INNER JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC
    `,
    [id],
  );

  return result.rows;
};
// Booking + its event's date; FOR UPDATE locks the booking row until COMMIT/ROLLBACK
const findBookingForCancel = async (id: string, db: DbExecutor = pool) => {
  const result = await db.query(
    `
      SELECT b.*, e.date AS event_date
      FROM bookings b
      INNER JOIN events e ON e.id = b.event_id
      WHERE b.id = $1
      FOR UPDATE OF b, e
    `,
    [id],
  );
  return result;
};

const cancelBooking = async (id: string, db: DbExecutor = pool) => {
  const result = await db.query(
    `
      UPDATE bookings
      SET status = 'cancelled', updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `,
    [id],
  );
  return result;
};

// Give the cancelled tickets back to the event
const releaseSeats = async (
  event_id: string,
  tickets_booked: number,
  db: DbExecutor = pool,
) => {
  const result = await db.query(
    `
      UPDATE events
      SET available_seats = LEAST(total_seats, available_seats + $1)
      WHERE id = $2
    `,
    [tickets_booked, event_id],
  );
  return result;
};

export const bookingRepository = {
  lockEventForBooking,
  decrementSeats,
  createbooking,
  getBookingByAttendeeId,
  findBookingForCancel,
  cancelBooking,
  releaseSeats
};
