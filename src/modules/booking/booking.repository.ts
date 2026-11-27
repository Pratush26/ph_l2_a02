import { pool } from "../../config/db";
import type { TCreateBooking } from "./booking.schema";

const createbooking = async (
  payload: TCreateBooking & { organizer_id: string },
) => {
  const {
    title,
    category,
    date,
    description,
    location,
    price,
    total_seats,
    organizer_id,
  } = payload;

  const result = await pool.query(
    `
    INSERT INTO bookings 
    (title, category, date, description, location, price, total_seats, available_seats, organizer_id)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8)
    RETURNING *
    `,
    [
      title,
      category,
      date,
      description,
      location,
      price,
      total_seats,
      organizer_id,
    ],
  );

  return result;
};

const getbookingById = async (id: string) => {
  const result = await pool.query(
    `SELECT * FROM bookings
    INNER JOIN users ON bookings.organizer_id = users.id
    WHERE id = $1
    `,
    [id],
  );
  return result;
};

const getbookings = async (search?: string) => {
  const result = await pool.query(
    `
      SELECT * FROM bookings
      WHERE
        ($1::TEXT IS NULL OR
          title ILIKE '%' || $1 || '%' OR
          description ILIKE '%' || $1 || '%'
        )
      ORDER BY created_at DESC
    `,
    [search || null],
  );

  return result.rows;
};

const deletebooking = async (id: string) => {
  const result = await pool.query("DELETE FROM bookings WHERE id = $1", [id]);
  return result;
};

const updatebooking = async ({
  id,
  payload,
}: {
  id: string;
  payload: Partial<TUpdatebooking>;
}) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
      UPDATE users
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        price = COALESCE($7, price),
      WHERE id = $8
      RETURNING *
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      id,
    ],
  );

  return result;
};

export const bookingRepository = {
  createbooking,
  getbookings,
  getbookingById,
  updatebooking,
  deletebooking,
};
