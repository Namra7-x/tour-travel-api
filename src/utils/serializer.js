import { Prisma } from "@prisma/client";

const isPlainObject = (value) =>
  Object.prototype.toString.call(value) === "[object Object]";

export const serializePrisma = (value) => {
  if (value === null || value === undefined) {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (value instanceof Prisma.Decimal) {
    return value.toString();
  }

  if (Array.isArray(value)) {
    return value.map((item) => serializePrisma(item));
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, entryValue]) => [
        key,
        serializePrisma(entryValue),
      ]),
    );
  }

  return value;
};
