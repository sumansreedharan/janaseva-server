
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma";

const createOfficer = async () => {
  const name = process.env.BOOTSTRAP_OFFICER_NAME?.trim();
  const email = process.env.BOOTSTRAP_OFFICER_EMAIL?.trim().toLowerCase();
  const password = process.env.BOOTSTRAP_OFFICER_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("Officer details are missing from environment variables");
  }

  if (password.length < 12) {
    throw new Error("Password must contain at least 12 characters");
  }

  const existingOfficer = await prisma.officer.findUnique({
    where: { email },
  });

  if (existingOfficer) {
    console.log("Officer already exists.");
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.officer.create({
    data: {
      name,
      email,
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log("Initial officer account created successfully.");
};

createOfficer()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
