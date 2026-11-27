import { pool } from "../../config/db";
import type { TCreateBooking, TUpdateBooking } from "./booking.schema";

const createbooking = async (
  payload: TCreateBooking,
) => {
  const { event_id, tickets_booked, attendee_id, total_price } = payload;

  const result = await pool.query(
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

const getbookingByAttendeeId = async (id: string) => {
  const result = await pool.query(
    `SELECT * FROM bookings
    WHERE attendee_id = $1
    `,
    [id],
  );
  return result.rows[0];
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
  createbooking,
  getbookingByAttendeeId,
  cancelBooking,
};
