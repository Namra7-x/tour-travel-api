import prisma from "../utils/prisma.js";
import AppError from "../utils/AppError.js";
import { serializePrisma } from "../utils/serializer.js";
import { reviewInclude } from "../utils/selects.js";
import { requireString } from "../utils/validators.js";

const recalculateTourReviewStats = async (tx, tourId) => {
  const stats = await tx.review.aggregate({
    where: { tourId },
    _avg: {
      rating: true,
    },
    _count: {
      id: true,
    },
  });

  await tx.tour.update({
    where: { id: tourId },
    data: {
      rating: stats._avg.rating ?? 0,
      totalReviews: stats._count.id,
    },
  });
};

export const createReview = async (req, res, next) => {
  try {
    const { tourId, rating, comment } = req.validated ?? req.body;

    const tour = await prisma.tour.findUnique({
      where: { id: tourId },
      select: { id: true },
    });

    if (!tour) {
      throw new AppError("Tour not found", 404);
    }

    const review = await prisma.$transaction(async (tx) => {
      const createdReview = await tx.review.create({
        data: {
          userId: req.user.id,
          tourId,
          rating,
          comment,
        },
      });

      await recalculateTourReviewStats(tx, tourId);

      return createdReview;
    });

    res.status(201).json({
      status: "success",
      data: serializePrisma(review),
    });
  } catch (error) {
    next(error);
  }
};

export const getReviewsByTour = async (req, res, next) => {
  try {
    const tourId = requireString(req.params.tourId, "Tour id");

    const tour = await prisma.tour.findUnique({
      where: { id: tourId },
      select: { id: true },
    });

    if (!tour) {
      throw new AppError("Tour not found", 404);
    }

    const reviews = await prisma.review.findMany({
      where: { tourId },
      orderBy: {
        createdAt: "desc",
      },
      include: reviewInclude,
    });

    res.status(200).json({
      status: "success",
      data: serializePrisma(reviews),
    });
  } catch (error) {
    next(error);
  }
};
