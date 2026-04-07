import { Router } from "express";
import {
  addWishlist,
  deleteWishlist,
  getWishlist,
} from "../controllers/wishlist.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { requireString } from "../utils/validators.js";

const router = Router();

const wishlistValidator = (req) => ({
  tourId: requireString(req.body.tourId, "Tour id"),
});

router.use(protect);

router.post("/", validate(wishlistValidator), addWishlist);
router.get("/", getWishlist);
router.delete("/:id", deleteWishlist);

export default router;
