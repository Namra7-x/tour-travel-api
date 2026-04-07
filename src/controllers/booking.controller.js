import { Prisma } from "@prisma/client";
import prisma from "../utils/prisma.js";
import AppError from "../utils/AppError.js";
import { serializePrisma } from "../utils/serializer.js";
import { bookingInclude } from "../utils/selects.js";
import { requireDate, requireString } from "../utils/validators.js";

const getEffectiveTourPrice = (tour) => tour.discountPrice ?? tour.price;

export const createBooking = async (req, res, next) => {
  try {
    const { tourId, date, peopleCount } = req.validated ?? req.body;
    const travelDate = requireDate(date, "date");

    if (travelDate.getTime() <= Date.now()) {
      throw new AppError("Booking date must be in the future", 400);
    }

    const tour = await prisma.tour.findUnique({
      where: { id: tourId },
      select: {
        id: true,
        maxGroupSize: true,
        price: true,
        discountPrice: true,
      },
    });

    if (!tour) {
      throw new AppError("Tour not found", 404);
    }

    if (peopleCount > tour.maxGroupSize) {
      throw new AppError(
        `People count cannot exceed ${tour.maxGroupSize}`,
        400,
      );
    }

    const unitPrice = getEffectiveTourPrice(tour);
    const totalPrice = new Prisma.Decimal(unitPrice.toString()).mul(peopleCount);

    const booking = await prisma.booking.create({
      data: {
        userId: req.user.id,
        tourId,
        date: travelDate,
        peopleCount,
        totalPrice,
        paymentStatus: "pending",
        bookingStatus: "pending",
      },
      include: bookingInclude,
    });

    res.status(201).json({
      status: "success",
      data: serializePrisma(booking),
    });
  } catch (error) {
    next(error);
  }
};

export const payBooking = async (req, res, next) => {
  try {
    const bookingId = requireString(req.params.id, "Booking id");

    const booking = await prisma.booking.findFirst({
      where: {
        id: bookingId,
        userId: req.user.id,
      },
      include: bookingInclude,
    });

    if (!booking) {
      throw new AppError("Booking not found", 404);
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: booking.id },
      data: {
        paymentStatus: "success",
        bookingStatus: "confirmed",
      },
      include: bookingInclude,
    });

    res.status(200).json({
      status: "success",
      message: "Payment simulated successfully",
      data: serializePrisma(updatedBooking),
    });
  } catch (error) {
    next(error);
  }
};

export const getBookings = async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: {
        userId: req.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: bookingInclude,
    });

    res.status(200).json({
      status: "success",
      data: serializePrisma(bookings),
    });
  } catch (error) {
    next(error);
  }
};
