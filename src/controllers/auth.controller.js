import bcrypt from "bcryptjs";
import prisma from "../utils/prisma.js";
import AppError from "../utils/AppError.js";
import { signToken } from "../utils/jwt.js";
import { safeUserSelect } from "../utils/selects.js";
import { serializePrisma } from "../utils/serializer.js";

const createTokenPayload = (user) => ({
  userId: user.id,
  email: user.email,
});

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.validated ?? req.body;
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: safeUserSelect,
    });

    const token = signToken(createTokenPayload(user));

    res.status(201).json({
      status: "success",
      token,
      data: serializePrisma({ user }),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.validated ?? req.body;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      throw new AppError("Invalid email or password", 401);
    }

    const { password: _password, ...safeUser } = user;

    const token = signToken(createTokenPayload(safeUser));

    res.status(200).json({
      status: "success",
      token,
      data: serializePrisma({ user: safeUser }),
    });
  } catch (error) {
    next(error);
  }
};
