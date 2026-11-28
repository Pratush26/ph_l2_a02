import { pool } from "../../config/db";
import type { TCreateEvent, TUpdateEvent } from "./event.schema";

const createEvent = async (
  payload: TCreateEvent & { organizer_id: string },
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
    INSERT INTO events 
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

  return result.rows[0];
};

const getEventById = async (id: string) => {
  const result = await pool.query(
    `
    SELECT e.*,
      json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS organizer
    FROM events e
    INNER JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1
    `,
    [id],
  );
  return result;
};

const getEvents = async (search?: string) => {
  const result = await pool.query(
    `
      SELECT * FROM events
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

const deleteEvent = async (id: string) => {
  const result = await pool.query("DELETE FROM events WHERE id = $1", [id]);
  return result;
};
const getConfirmedBookingsByEvent = async (id: string) => {
  const result = await pool.query(
    `
    SELECT 1 FROM bookings
    WHERE event_id = $1 AND status = $2
    `,
    [id, "confirmed"],
  );

  return result.rowCount;
};

const updateEvent = async ({
  id,
  payload,
}: {
  id: string;
  payload: Partial<TUpdateEvent>;
}) => {
  const { title, description, category, date, location, total_seats, price, available_seats } =
    payload;

  const result = await pool.query(
    `
      UPDATE events
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        available_seats = COALESCE($7, available_seats),
        price = COALESCE($8, price),
        updated_at = NOW()
      WHERE id = $9
      RETURNING *
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      available_seats ?? null,
      price ?? null,
      id,
    ],
  );

  return result;
};

export const eventRepository = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getConfirmedBookingsByEvent
};
