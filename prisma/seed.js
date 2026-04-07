import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, Prisma } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured");
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});
const decimal = (value) => new Prisma.Decimal(value);

async function main() {
  const hashedPassword = await bcrypt.hash("Password123!", 12);

  await prisma.$transaction([
    prisma.review.deleteMany({}),
    prisma.booking.deleteMany({}),
    prisma.wishlist.deleteMany({}),
    prisma.itinerary.deleteMany({}),
    prisma.tourImage.deleteMany({}),
    prisma.tour.deleteMany({}),
    prisma.user.deleteMany({}),
  ]);

  const user = await prisma.user.create({
    data: {
      name: "Demo User",
      email: "demo@tourtravel.com",
      password: hashedPassword,
    },
  });

  const tours = await Promise.all(
    [
      {
        title: "Santorini Sunset Escape",
        location: "Santorini",
        country: "Greece",
        price: decimal("1299.00"),
        discountPrice: decimal("1099.00"),
        duration: 5,
        maxGroupSize: 12,
        description:
          "A premium island getaway with iconic whitewashed views, sunsets, and curated experiences.",
        category: "Luxury",
        images: [
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
          "https://images.unsplash.com/photo-1500375592092-40eb2168fd21",
        ],
        itinerary: [
          {
            dayNumber: 1,
            title: "Arrival and welcome dinner",
            description: "Settle in and enjoy a guided sunset dinner.",
          },
          {
            dayNumber: 2,
            title: "Caldera boat tour",
            description: "Cruise the caldera with time for swimming and views.",
          },
        ],
      },
      {
        title: "Tokyo City Explorer",
        location: "Tokyo",
        country: "Japan",
        price: decimal("1599.00"),
        discountPrice: null,
        duration: 7,
        maxGroupSize: 8,
        description:
          "Fast-paced city experience covering food, culture, and modern landmarks.",
        category: "Adventure",
        images: [
          "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf",
          "https://images.unsplash.com/photo-1526481280698-8fcc13fd4f94",
        ],
        itinerary: [
          {
            dayNumber: 1,
            title: "Shibuya and Harajuku",
            description: "Explore iconic neighborhoods and local street food.",
          },
          {
            dayNumber: 2,
            title: "Temple and market tour",
            description: "Visit cultural sites and sample fresh cuisine.",
          },
        ],
      },
      {
        title: "Marrakech Desert Journey",
        location: "Marrakech",
        country: "Morocco",
        price: decimal("899.00"),
        discountPrice: decimal("749.00"),
        duration: 4,
        maxGroupSize: 15,
        description:
          "A rich mix of souks, desert adventure, and traditional Moroccan hospitality.",
        category: "Cultural",
        images: [
          "https://images.unsplash.com/photo-1489749798305-4fea3ae63d43",
          "https://images.unsplash.com/photo-1502920917128-1aa500764b77",
        ],
        itinerary: [
          {
            dayNumber: 1,
            title: "Medina orientation",
            description: "Guided walk through souks and historic districts.",
          },
          {
            dayNumber: 2,
            title: "Desert excursion",
            description: "Camel ride and overnight-style desert experience.",
          },
        ],
      },
    ].map((tour) =>
      prisma.tour.create({
        data: {
          title: tour.title,
          location: tour.location,
          country: tour.country,
          price: tour.price,
          discountPrice: tour.discountPrice,
          duration: tour.duration,
          maxGroupSize: tour.maxGroupSize,
          description: tour.description,
          category: tour.category,
          images: {
            create: tour.images.map((url) => ({ url })),
          },
          itinerary: {
            create: tour.itinerary,
          },
        },
      }),
    ),
  );

  await prisma.wishlist.create({
    data: {
      userId: user.id,
      tourId: tours[1].id,
    },
  });

  await prisma.booking.create({
    data: {
      userId: user.id,
      tourId: tours[0].id,
      date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      peopleCount: 2,
      totalPrice: decimal("2198.00"),
      paymentStatus: "pending",
      bookingStatus: "pending",
    },
  });

  await prisma.review.create({
    data: {
      userId: user.id,
      tourId: tours[0].id,
      rating: 5,
      comment: "Excellent curated travel experience.",
    },
  });

  await prisma.tour.update({
    where: { id: tours[0].id },
    data: {
      rating: 5,
      totalReviews: 1,
    },
  });

  console.log("Seed completed successfully");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
