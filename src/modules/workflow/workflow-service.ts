
import { prisma } from "../../config/prisma";
import { WorkflowStage } from "../../generated/prisma/client";

const nextStage: Record<WorkflowStage, WorkflowStage | null> = {
  DOCUMENT_REVIEW: "FIELD_VERIFICATION",
  FIELD_VERIFICATION: "RECOMMENDATION",
  RECOMMENDATION: "FINAL_DECISION",
  FINAL_DECISION: null,
};

export class WorkflowError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "WorkflowError";
  }
}

// Move application to the next stage
export const advanceApplication = async (
  applicationId: string,
  officerId: string,
  remarks?: string
) => {
  return prisma.$transaction(async (tx) => {
    const application = await tx.application.findUnique({
      where: { id: applicationId },
    });

    if (!application) {
      throw new WorkflowError("Application not found", 404);
    }

    if (
      application.status === "APPROVED" ||
      application.status === "REJECTED"
    ) {
      throw new WorkflowError(
        "Application is already finalized",
        400
      );
    }

    const upcomingStage = nextStage[application.currentStage];

    if (!upcomingStage) {
      throw new WorkflowError(
        "Application is already at the final decision stage",
        400
      );
    }

    const updatedApplication = await tx.application.update({
      where: { id: applicationId },
      data: {
        currentStage: upcomingStage,
        status: "IN_PROGRESS",
      },
    });

    // Record the completed stage
    await tx.applicationHistory.create({
      data: {
        applicationId,
        performedById: officerId,
        stage: application.currentStage,
        action: "FORWARDED",
        remarks,
      },
    });

    // Record the beginning of the next stage
    await tx.applicationHistory.create({
      data: {
        applicationId,
        performedById: officerId,
        stage: upcomingStage,
        action: "STAGE_STARTED",
      },
    });

    return updatedApplication;
  });
};

// Make the final human decision
export const decideApplication = async (
  applicationId: string,
  officerId: string,
  decision: "APPROVED" | "REJECTED" | "RETURNED",
  remarks: string
) => {
  return prisma.$transaction(async (tx) => {
    const application = await tx.application.findUnique({
      where: { id: applicationId },
    });

    if (!application) {
      throw new WorkflowError("Application not found", 404);
    }

    if (application.currentStage !== "FINAL_DECISION") {
      throw new WorkflowError(
        "Application has not reached the final decision stage",
        400
      );
    }

    if (
      application.status === "APPROVED" ||
      application.status === "REJECTED"
    ) {
      throw new WorkflowError(
        "Application is already finalized",
        400
      );
    }

    if (!remarks.trim()) {
      throw new WorkflowError(
        "Decision remarks are required",
        400
      );
    }

    const updatedApplication = await tx.application.update({
      where: { id: applicationId },
      data: {
        status: decision,
        ...(decision === "RETURNED" && {
          currentStage: "RECOMMENDATION",
        }),
      },
    });

    await tx.applicationHistory.create({
      data: {
        applicationId,
        performedById: officerId,
        stage: application.currentStage,
        action: decision,
        remarks,
      },
    });

    return updatedApplication;
  });
};


export const getApplicationHistory = async (
  applicationId: string
) => {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    select: { id: true },
  });

  if (!application) {
    throw new WorkflowError("Application not found", 404);
  }

  return prisma.applicationHistory.findMany({
    where: { applicationId },
    include: {
      performedBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });
};

