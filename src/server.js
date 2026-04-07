import "dotenv/config";
import app from "./app.js";
import prisma from "./utils/prisma.js";

const PORT = Number(process.env.PORT || 5000);

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const shutdown = async () => {
  try {
    await prisma.$disconnect();
  } finally {
    server.close(() => {
      process.exit(0);
    });
  }
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
