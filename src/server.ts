
import app from "./app";
import { prisma } from "./config/prisma";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Establish database connection
    await prisma.$connect();

    console.log("PostgreSQL connected successfully");

    // Start Express server
    app.listen(PORT, () => {
      console.log(`Janaseva API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();
