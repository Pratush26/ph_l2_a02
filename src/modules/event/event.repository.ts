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
const hasConfirmedBookings = async (id: string): Promise<boolean> => {
  const result = await pool.query(
    `
    SELECT EXISTS (
      SELECT 1 FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'
    ) AS has_confirmed
    `,
    [id],
  );

  return Boolean(result.rows[0]?.has_confirmed);
};

// Partial update: omitted fields keep their current value (COALESCE).
// When total_seats changes, available_seats is recalculated atomically as
// new_total - tickets_sold, and the row is only updated if new_total >= tickets_sold.
const updateEvent = async ({
  id,
  payload,
}: {
  id: string;
  payload: TUpdateEvent;
}) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
      UPDATE events
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4::timestamptz, date),
        location = COALESCE($5, location),
        available_seats = CASE
          WHEN $6::int IS NULL THEN available_seats
          ELSE $6::int - (total_seats - available_seats)
        END,
        total_seats = COALESCE($6::int, total_seats),
        price = COALESCE($7::numeric, price),
        updated_at = NOW()
      WHERE id = $8
        AND ($6::int IS NULL OR $6::int >= total_seats - available_seats)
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

export const eventRepository = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  hasConfirmedBookings,
};
