import { Prisma } from "@prisma/client";
import AppError from "../utils/AppError.js";

const normalizeError = (error) => {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return new AppError("Duplicate record found", 409);
    }

    if (error.code === "P2025") {
      return new AppError("Record not found", 404);
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return new AppError("Invalid database request", 400);
  }

  if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
    return new AppError("Invalid or expired token", 401);
  }

  return error;
};

export const errorHandler = (error, req, res, next) => {
  const normalized = normalizeError(error);
  const statusCode = normalized.statusCode || 500;
  const status = normalized.status || (statusCode >= 500 ? "error" : "fail");

  const payload = {
    status,
    message: normalized.message || "Internal Server Error",
  };

  if (normalized.details) {
    payload.details = normalized.details;
  }

  if (process.env.NODE_ENV !== "production") {
    payload.stack = normalized.stack;
  }

  res.status(statusCode).json(payload);
};
