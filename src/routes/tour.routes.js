import { Router } from "express";
import { getTourById, getTours } from "../controllers/tour.controller.js";

const router = Router();

router.get("/", getTours);
router.get("/:id", getTourById);

export default router;
