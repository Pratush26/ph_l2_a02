import bcrypt from "bcryptjs";
import { authRepository } from "./auth.repository";
import { loginSchema, signupSchema } from "./auth.schema";
import { jwtHelper } from "../../utils/helper/tokenModifiers";
import AppError from "../../utils/AppError";

const registerUser = async (payload: unknown) => {
  // Throws ZodError -> 400 via globalErrorHandler
  const { name, email, role, password } = signupSchema.parse(payload);
  const hashedPassword = await bcrypt.hash(password, 13);

  // Duplicate email throws pg error 23505 -> 409 via globalErrorHandler
  const result = await authRepository.registerUser({
    name,
    email,
    role,
    password: hashedPassword,
  });
  delete result.rows[0].password
  return result.rows[0];
};

const loginUser = async (payload: unknown) => {
  const { email, password } = loginSchema.parse(payload);

  const result = await authRepository.getUserByEmail(email);
  const user = result.rows[0];

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError(401, "Invalid Email or Password");
  }

  // README: JWT payload is { id, role }
  const jwtPayload = { id: user.id, role: user.role };
  const token = jwtHelper.generateAccessToken(jwtPayload);
  const refreshToken = jwtHelper.generateRefreshToken(jwtPayload);

  // Never send the password hash back
  delete user.password;
  delete user.created_at;
  delete user.updated_at;
  return { user, token, refreshToken };
};

export const authService = {
  registerUser,
  loginUser,
};
