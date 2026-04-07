import prisma from "../utils/prisma.js";
import AppError from "../utils/AppError.js";
import { serializePrisma } from "../utils/serializer.js";
import { wishlistInclude } from "../utils/selects.js";
import { requireString } from "../utils/validators.js";

export const addWishlist = async (req, res, next) => {
  try {
    const { tourId } = req.validated ?? req.body;

    const tour = await prisma.tour.findUnique({
      where: { id: tourId },
      select: { id: true },
    });

    if (!tour) {
      throw new AppError("Tour not found", 404);
    }

    const wishlistItem = await prisma.wishlist.create({
      data: {
        userId: req.user.id,
        tourId,
      },
      include: wishlistInclude,
    });

    res.status(201).json({
      status: "success",
      data: serializePrisma(wishlistItem),
    });
  } catch (error) {
    next(error);
  }
};

export const getWishlist = async (req, res, next) => {
  try {
    const wishlist = await prisma.wishlist.findMany({
      where: { userId: req.user.id },
      orderBy: {
        createdAt: "desc",
      },
      include: wishlistInclude,
    });

    res.status(200).json({
      status: "success",
      data: serializePrisma(wishlist),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteWishlist = async (req, res, next) => {
  try {
    const wishlistId = requireString(req.params.id, "Wishlist id");

    const result = await prisma.wishlist.deleteMany({
      where: {
        id: wishlistId,
        userId: req.user.id,
      },
    });

    if (result.count === 0) {
      throw new AppError("Wishlist item not found", 404);
    }

    res.status(200).json({
      status: "success",
      message: "Wishlist item deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
