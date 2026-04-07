import { Router } from "express";
import { createReview, getReviewsByTour } from "../controllers/review.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { requireInteger, requireString } from "../utils/validators.js";

const router = Router();

const reviewValidator = (req) => ({
  tourId: requireString(req.body.tourId, "Tour id"),
  rating: requireInteger(req.body.rating, "rating", { min: 1, max: 5 }),
  comment: requireString(req.body.comment, "comment", {
    minLength: 2,
    maxLength: 1000,
  }),
});

router.get("/:tourId", getReviewsByTour);

router.use(protect);

router.post("/", validate(reviewValidator), createReview);

export default router;
