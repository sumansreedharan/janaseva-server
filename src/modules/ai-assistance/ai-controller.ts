import { Response } from "express";
import { AuthRequest } from "../../middleware/auth-middleware";

import { WorkflowStage } from "../../generated/prisma/client";
import { generateAiAssistance } from "./ai-service";

export const generateAssistance = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const applicationId = req.params.applicationId;
    const officerId = req.officer?.sub;

    const { stage, context } = req.body;

    // Validate application ID
    if (typeof applicationId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    // Validate authenticated officer
    if (!officerId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    // Validate workflow stage
    if (
      typeof stage !== "string" ||
      !Object.values(WorkflowStage).includes(stage as WorkflowStage)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid workflow stage",
      });
    }

    // Validate context
    if (typeof context !== "string" || !context.trim()) {
      return res.status(400).json({
        success: false,
        message: "Officer-provided information is required",
      });
    }

    const assistance = await generateAiAssistance(
      applicationId,
      officerId,
      stage as WorkflowStage,
      context
    );

    return res.status(201).json({
      success: true,
      message: "AI assistance generated successfully",
      data: assistance,
    });
  } catch (error) {
    console.error("AI assistance error:", error);

    const message =
      error instanceof Error ? error.message : "Something went wrong";

    if (message === "Application not found") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    if (
      message === "Application is not currently at this stage" ||
      message.startsWith("Cannot generate AI assistance") ||
      message === "Officer-provided information is required" ||
      message.startsWith("Input cannot exceed")
    ) {
      return res.status(400).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to generate AI assistance",
    });
  }
};