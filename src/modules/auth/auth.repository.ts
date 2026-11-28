import { pool } from "../../config/db";
import type { TSignup } from "./auth.schema";

const registerUser = async (payload: TSignup) => {
  const { name, email, role, password } = payload;

  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)
    RETURNING *
    `,
    [name, email, password, role ?? "attendee"],
  );

  return result.rows[0];
};

const getUserByEmail = async (email: string) => {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result;
};

const getUserById = async (id: string) => {
  const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  return result;
};

export const authRepository = {
  registerUser,
  getUserByEmail,
  getUserById,
};
