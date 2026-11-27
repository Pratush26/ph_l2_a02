import type { JwtPayload, SignOptions } from "jsonwebtoken";
import jwt from "jsonwebtoken";
import config from "../../config";
import { authRepository } from "../../modules/auth/auth.repository";
import AppError from "../AppError";

const generateAccessToken = (payload: JwtPayload) => {
  return jwt.sign(payload, config.auth_secret, {
    expiresIn: (config.jwt_expires_in ?? "1h") as NonNullable<SignOptions["expiresIn"]>,
  });
};

const generateRefreshToken = (payload: JwtPayload) => {
  return jwt.sign(payload, config.auth_refresh_secret, {
    expiresIn: "1d",
  });
};
const verifyToken = async (payload: string) => {
  const user = jwt.verify(payload, config.auth_secret) as JwtPayload;
  const result = await authRepository.getUserByEmail(user.email);
  if (!result.rowCount) {
    throw new AppError(401, "Unauthorized user!");
  }
  return user;
};

// const refreshAccessToken = async (token: string) => {
//   if (!token) {
//     throw new Error("Unauthorized access!!");
//   }
//   const decode = jwt.verify(
//     token as string,
//     config.auth_refresh_secret,
//   ) as JwtPayload;

//   const user = await pool.query(
//     `
//     SELECT * FROM users WHERE email=$1
//     `,
//     [decode.email],
//   );
//   //   console.log(user.rows[0]);
//   if (user.rowCount === 0) {
//     throw new Error("User not found!!");
//   }
//   if (!user.rows[0].is_active) {
//     throw new Error("Forbidden!!");
//   }

//   const jwtPayload = {
//     id: user.rows[0].id,
//     name: user.rows[0].name,
//     email: user.rows[0].email,
//     role: user.rows[0].role,
//   };

//   const accessToken = jwt.sign(jwtPayload, config.auth_secret, {
//     expiresIn: "1h",
//   });

//   return { token: accessToken };
// };

export const jwtHelper = {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  // refreshAccessToken
};