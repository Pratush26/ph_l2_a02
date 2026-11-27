import { pool } from "../../config/db";
import type { TCreateEvent, TEvent } from "./event.schema";

const createEvent = async (payload: TCreateEvent & {organizer_id: string}) => {
  const { title, category, date, description, location, price, total_seats, organizer_id } =
    payload;

  const result = await pool.query(
    `
    INSERT INTO events 
    (title, category, date, description, location, price, total_seats, available_seats, organizer_id)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8)
    RETURNING *
    `,
    [title, category, date, description, location, price, total_seats, organizer_id],
  );

  return result;
};

const getEventById = async (id: string) => {
  const result = await pool.query("SELECT * FROM events WHERE id = $1", [
    id,
  ]);
  return result;
};
const getEvents = async (email: string) => {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result;
};
const updateEvent = async ({
  id,
  payload,
}: {
  id: string | number;
  payload: Partial<TEvent>;
}) => {
  const { name, email, password, age } = payload;

  const result = await pool.query(
    `
      UPDATE users
      SET
        name = COALESCE($1, name),
        email = COALESCE($2, email),
        password = COALESCE($3, password),
        age = COALESCE($4, age),
        updated_at = NOW()
      WHERE id = $5
      RETURNING *
    `,
    [name ?? null, email ?? null, password ?? null, age ?? null, id],
  );

  return result;
};
export const eventRepository = {
  createEvent,
  getUserByEmail,
};
