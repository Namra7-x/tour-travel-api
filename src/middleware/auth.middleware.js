import prisma from "../utils/prisma.js";
import AppError from "../utils/AppError.js";
import { verifyToken } from "../utils/jwt.js";
import { safeUserSelect } from "../utils/selects.js";

const getTokenFromHeader = (headerValue) => {
  if (!headerValue || typeof headerValue !== "string") {
    return null;
  }

  const [scheme, token] = headerValue.split(" ");
  if (scheme !== "Bearer" || !token) {
    return null;
  }

  return token;
};

export const protect = async (req, res, next) => {
  try {
    const token = getTokenFromHeader(req.headers.authorization);

    if (!token) {
      throw new AppError("You are not logged in", 401);
    }

    const decoded = verifyToken(token);

    if (!decoded?.userId) {
      throw new AppError("Invalid authentication token", 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: safeUserSelect,
    });

    if (!user) {
      throw new AppError(
        "The user belonging to this token no longer exists",
        401,
      );
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
