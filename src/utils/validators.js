import AppError from "./AppError.js";

const trimValue = (value) =>
  typeof value === "string" ? value.trim() : value;

export const requireString = (
  value,
  fieldName,
  { minLength = 1, maxLength = 255 } = {},
) => {
  const trimmed = trimValue(value);

  if (typeof trimmed !== "string" || trimmed.length === 0) {
    throw new AppError(`${fieldName} is required`, 400);
  }

  if (trimmed.length < minLength) {
    throw new AppError(
      `${fieldName} must be at least ${minLength} characters long`,
      400,
    );
  }

  if (trimmed.length > maxLength) {
    throw new AppError(
      `${fieldName} must be at most ${maxLength} characters long`,
      400,
    );
  }

  return trimmed;
};

export const requireEmail = (value) => {
  const email = requireString(value, "Email", { maxLength: 254 }).toLowerCase();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    throw new AppError("Please provide a valid email address", 400);
  }

  return email;
};

export const requireInteger = (
  value,
  fieldName,
  { min, max } = {},
) => {
  const number = Number(value);

  if (!Number.isInteger(number)) {
    throw new AppError(`${fieldName} must be an integer`, 400);
  }

  if (min !== undefined && number < min) {
    throw new AppError(`${fieldName} must be at least ${min}`, 400);
  }

  if (max !== undefined && number > max) {
    throw new AppError(`${fieldName} must be at most ${max}`, 400);
  }

  return number;
};

export const requireNumber = (value, fieldName, { min, max } = {}) => {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    throw new AppError(`${fieldName} must be a valid number`, 400);
  }

  if (min !== undefined && number < min) {
    throw new AppError(`${fieldName} must be at least ${min}`, 400);
  }

  if (max !== undefined && number > max) {
    throw new AppError(`${fieldName} must be at most ${max}`, 400);
  }

  return number;
};

export const requireDate = (value, fieldName) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new AppError(`${fieldName} must be a valid date`, 400);
  }

  return date;
};

export const parsePagination = (
  query,
  { defaultPage = 1, defaultLimit = 10, maxLimit = 50 } = {},
) => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || defaultPage);
  const limit = Math.min(
    maxLimit,
    Math.max(1, Number.parseInt(query.limit, 10) || defaultLimit),
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};
