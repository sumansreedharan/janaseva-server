-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('SUBMITTED', 'IN_PROGRESS', 'RETURNED', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "WorkflowStage" AS ENUM ('DOCUMENT_REVIEW', 'FIELD_VERIFICATION', 'RECOMMENDATION', 'FINAL_DECISION');

-- CreateEnum
CREATE TYPE "OfficerRole" AS ENUM ('ADMIN', 'REVIEW_OFFICER', 'FIELD_OFFICER', 'RECOMMENDING_OFFICER', 'APPROVING_OFFICER');

-- CreateEnum
CREATE TYPE "HistoryAction" AS ENUM ('STAGE_STARTED', 'AI_ASSISTANCE_GENERATED', 'FORWARDED', 'RETURNED', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "AiTaskType" AS ENUM ('DOCUMENT_CHECK', 'FIELD_NOTE_SUMMARY', 'EVIDENCE_SUMMARY');

-- CreateTable
CREATE TABLE "Officer" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "OfficerRole" NOT NULL DEFAULT 'REVIEW_OFFICER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Officer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Application" (
    "id" UUID NOT NULL,
    "applicationNumber" TEXT NOT NULL,
    "applicantName" TEXT NOT NULL,
    "applicantPhone" TEXT,
    "declaredAnnualIncome" DECIMAL(12,2),
    "status" "ApplicationStatus" NOT NULL DEFAULT 'SUBMITTED',
    "currentStage" "WorkflowStage" NOT NULL DEFAULT 'DOCUMENT_REVIEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Application_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApplicationHistory" (
    "id" UUID NOT NULL,
    "applicationId" UUID NOT NULL,
    "performedById" UUID,
    "stage" "WorkflowStage" NOT NULL,
    "action" "HistoryAction" NOT NULL,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApplicationHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiAssistance" (
    "id" UUID NOT NULL,
    "applicationId" UUID NOT NULL,
    "stage" "WorkflowStage" NOT NULL,
    "taskType" "AiTaskType" NOT NULL,
    "output" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiAssistance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Officer_email_key" ON "Officer"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Application_applicationNumber_key" ON "Application"("applicationNumber");

-- CreateIndex
CREATE INDEX "ApplicationHistory_applicationId_createdAt_idx" ON "ApplicationHistory"("applicationId", "createdAt");

-- CreateIndex
CREATE INDEX "AiAssistance_applicationId_createdAt_idx" ON "AiAssistance"("applicationId", "createdAt");

-- AddForeignKey
ALTER TABLE "ApplicationHistory" ADD CONSTRAINT "ApplicationHistory_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApplicationHistory" ADD CONSTRAINT "ApplicationHistory_performedById_fkey" FOREIGN KEY ("performedById") REFERENCES "Officer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiAssistance" ADD CONSTRAINT "AiAssistance_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application"("id") ON DELETE CASCADE ON UPDATE CASCADE;
