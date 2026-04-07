import { Router } from "express";
import {
  createBooking,
  getBookings,
  payBooking,
} from "../controllers/booking.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { requireDate, requireInteger, requireString } from "../utils/validators.js";

const router = Router();

const bookingValidator = (req) => ({
  tourId: requireString(req.body.tourId, "Tour id"),
  date: requireDate(req.body.date, "date"),
  peopleCount: requireInteger(req.body.peopleCount, "peopleCount", { min: 1 }),
});

router.use(protect);

router.post("/", validate(bookingValidator), createBooking);
router.post("/:id/pay", payBooking);
router.get("/", getBookings);

export default router;
