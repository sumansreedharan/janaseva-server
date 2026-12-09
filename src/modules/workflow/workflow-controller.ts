
import { Request, Response } from "express";
import { AuthRequest } from "../../middleware/auth-middleware";
import {
  advanceApplication,
  decideApplication,
  WorkflowError,getApplicationHistory
} from "../workflow/workflow-service";

export const advance = async (req: AuthRequest, res: Response) => {
  try {
    const applicationId = req.params.applicationId;

if (typeof applicationId !== "string" || !applicationId) {
  return res.status(400).json({
    success: false,
    message: "Invalid application ID",
  });
}
    const { remarks } = req.body;
    const officerId = req.officer?.sub;

    if (!officerId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (
      remarks !== undefined &&
      typeof remarks !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Remarks must be a string",
      });
    }

    const application = await advanceApplication(
      applicationId,
      officerId,
      remarks?.trim()
    );

    return res.status(200).json({
      success: true,
      message: "Application moved to the next stage",
      data: application,
    });
  } catch (error) {
    if (error instanceof WorkflowError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Advance application error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to advance application",
    });
  }
};

export const decide = async (req: AuthRequest, res: Response) => {
  try {
    const applicationId = req.params.applicationId;

if (typeof applicationId !== "string" || !applicationId) {
  return res.status(400).json({
    success: false,
    message: "Invalid application ID",
  });
}
    const { decision, remarks } = req.body;
    const officerId = req.officer?.sub;

    if (!officerId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const validDecisions = ["APPROVED", "REJECTED", "RETURNED"];

    if (!validDecisions.includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Invalid decision",
      });
    }

    if (
      typeof remarks !== "string" ||
      !remarks.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Decision remarks are required",
      });
    }

    const application = await decideApplication(
      applicationId,
      officerId,
      decision,
      remarks.trim()
    );

    return res.status(200).json({
      success: true,
      message: `Application ${decision.toLowerCase()} successfully`,
      data: application,
    });
  } catch (error) {
    if (error instanceof WorkflowError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Application decision error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process application decision",
    });
  }
};


export const getHistory = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const applicationId = req.params.applicationId;

    if (typeof applicationId !== "string" || !applicationId) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    const history = await getApplicationHistory(applicationId);

    return res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    if (error instanceof WorkflowError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Get application history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve application history",
    });
  }
};
