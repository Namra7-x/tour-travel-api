import express from "express";
import cors from "cors";
import AppError from "./utils/AppError.js";
import authRoutes from "./routes/auth.routes.js";
import tourRoutes from "./routes/tour.routes.js";
import wishlistRoutes from "./routes/wishlist.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import { notFound } from "./middleware/notFound.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();
app.disable("x-powered-by");

// ✅ PRO CORS (dev + production safe)
if (process.env.NODE_ENV === "development") {
  app.use(cors()); // allow all in dev
} else {
  const allowedOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);

        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        return callback(
          new AppError(`CORS blocked for origin ${origin}`, 403)
        );
      },
      credentials: true,
    })
  );
}

app.use(express.json({ limit: "1mb" }));

// ✅ IMPORTANT (fixes Render 521)
app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Backend is healthy",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/tours", tourRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;