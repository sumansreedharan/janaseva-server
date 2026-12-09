
import { Request, Response } from "express";
import { loginOfficer } from "../auth/auth-service";
import { AuthRequest } from "../../middleware/auth-middleware";
import { getCurrentOfficer } from "../auth/auth-service";

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Call authentication service
    const result = await loginOfficer({
      email: email.trim().toLowerCase(),
      password,
    });

    // Invalid credentials
    if (!result) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Successful login
    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const officerId = req.officer?.sub;

    if (!officerId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const officer = await getCurrentOfficer(officerId);

    if (!officer) {
      return res.status(401).json({
        success: false,
        message: "Officer account not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: officer,
    });
  } catch (error) {
    console.error("Get current officer error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
