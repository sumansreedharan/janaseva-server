
import { Request, Response } from "express";
import {
  ApplicationStatus,
  WorkflowStage,
} from "../../generated/prisma/client";
import {
  createApplication,
  getApplications,getApplicationById
} from "../application/app-service";

export const create = async (req: Request, res: Response) => {
  try {
    const {
      applicantName,
      applicantPhone,
      declaredAnnualIncome,
    } = req.body;

    // Validate applicant name
    if (
      typeof applicantName !== "string" ||
      !applicantName.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Applicant name is required",
      });
    }

    // Validate optional phone number
    if (
      applicantPhone !== undefined &&
      typeof applicantPhone !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid applicant phone number",
      });
    }

    // Validate optional annual income
    if (
      declaredAnnualIncome !== undefined &&
      (typeof declaredAnnualIncome !== "number" ||
        !Number.isFinite(declaredAnnualIncome) ||
        declaredAnnualIncome < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Annual income must be a valid non-negative number",
      });
    }

    const application = await createApplication({
      applicantName: applicantName.trim(),
      applicantPhone: applicantPhone?.trim(),
      declaredAnnualIncome,
    });

    return res.status(201).json({
      success: true,
      message: "Application created successfully",
      data: application,
    });
  } catch (error) {
    console.error("Create application error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create application",
    });
  }
};

export const list = async (req: Request, res: Response) => {
  try {
    const { status, stage } = req.query;

    const validStatuses = Object.values(ApplicationStatus);
    const validStages = Object.values(WorkflowStage);

    if (
      status !== undefined &&
      (typeof status !== "string" || !validStatuses.includes(status as ApplicationStatus))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    if (
      stage !== undefined &&
      (typeof stage !== "string" || !validStages.includes(stage as WorkflowStage))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid workflow stage",
      });
    }

    const applications = await getApplications({
      status: status as ApplicationStatus | undefined,
      stage: stage as WorkflowStage | undefined,
    });

    return res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    console.error("Get applications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve applications",
    });
  }
};


export const getById = async (req: Request, res: Response) => {
  try {
    const id = Array.isArray(req.params.id)
  ? req.params.id[0]
  : req.params.id;

if (!id) {
  return res.status(400).json({
    success: false,
    message: "Application ID is required",
  });
}

    const application = await getApplicationById(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    console.error("Get application by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve application",
    });
  }
};
