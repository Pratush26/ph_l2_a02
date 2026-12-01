import type { Response } from "express";

export type TFieldError = {
  field: string;
  message: string;
};

type TReponse<T> = {
  message: string;
  data?: T;
  error?: any;
  errors?: TFieldError[] | undefined;
  token?: string;
};

const sendResponse = <T>(success: boolean, status_code: number, res: Response, data: TReponse<T>) => {
  res.status(status_code).json({
    success: success,
    message: data.message,
    data: data.data,
    errors: data.errors,
    error: data.error,
    token: data.token,
  });
};

export default sendResponse;
