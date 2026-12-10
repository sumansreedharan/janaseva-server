import { prisma } from "../../config/prisma";
import { ApplicationStatus, WorkflowStage } from "../../generated/prisma/client";

interface CreateApplicationInput {
  applicantName: string;
  applicantPhone?: string;
  declaredAnnualIncome?: number;
}

interface GetApplicationsInput {
  status?: ApplicationStatus;
  stage?: WorkflowStage;
}

export const createApplication = async (
  input: CreateApplicationInput
) => {
  const applicationNumber = `JAN-${Date.now()}`;

  return prisma.application.create({
    data: {
      applicationNumber,
      applicantName: input.applicantName,
      applicantPhone: input.applicantPhone,
      declaredAnnualIncome: input.declaredAnnualIncome,
      status: "SUBMITTED",
      currentStage: "DOCUMENT_REVIEW",
    },
  });
};

export const getApplications = async (
  filters: GetApplicationsInput
) => {
  return prisma.application.findMany({
    where: {
      ...(filters.status && { status: filters.status }),
      ...(filters.stage && { currentStage: filters.stage }),
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};


export const getApplicationById = async (id: string) => {
  return prisma.application.findUnique({
    where: {
      id,
    },
  });
};

