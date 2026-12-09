
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/prisma";

interface LoginInput {
  email: string;
  password: string;
}

export const loginOfficer = async ({ email, password }: LoginInput) => {
  // 1. Find officer by email
  const officer = await prisma.officer.findUnique({
    where: { email },
  });

  // 2. Reject invalid credentials
  if (!officer) {
    return null;
  }

  // 3. Compare entered password with stored password hash
  const isPasswordValid = await bcrypt.compare(
    password,
    officer.passwordHash
  );

  if (!isPasswordValid) {
    return null;
  }

  // 4. Check JWT secret
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not configured");
  }

  // 5. Generate JWT
  const token = jwt.sign(
    {
      sub: officer.id,
      role: officer.role,
    },
    jwtSecret,
    {
      expiresIn: 86400,
    }
  );

  // 6. Return token and safe officer details
  return {
    token,
    officer: {
      id: officer.id,
      name: officer.name,
      email: officer.email,
      role: officer.role,
    },
  };
};


export const getCurrentOfficer = async (officerId: string) => {
  return prisma.officer.findUnique({
    where: { id: officerId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });
};

