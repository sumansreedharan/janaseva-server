import { prisma } from "../../config/prisma";
import { getGeminiClient } from "../../config/gemini";

import {
  WorkflowStage,
  AiTaskType,
} from "../../generated/prisma/client";

const taskTypeByStage: Record<WorkflowStage, AiTaskType> = {
  DOCUMENT_REVIEW: "DOCUMENT_CHECK",
  FIELD_VERIFICATION: "FIELD_NOTE_SUMMARY",
  RECOMMENDATION: "EVIDENCE_SUMMARY",
  FINAL_DECISION: "EVIDENCE_SUMMARY",
};

const createPrompt = (stage: WorkflowStage, context: string) => {
  const instructions: Record<WorkflowStage, string> = {
    DOCUMENT_REVIEW:
      "Review the provided document information. Identify potentially missing documents, incomplete details, and inconsistencies. Do not claim to have verified documents that were not provided.",

    FIELD_VERIFICATION:
      "Summarize the field officer's observations. Highlight inconsistencies, missing information, and points requiring further verification.",

    RECOMMENDATION:
      "Summarize the available evidence objectively. Highlight supporting information, gaps, and points the recommending officer should consider.",

    FINAL_DECISION:
      "Prepare a neutral summary of the available application information. Highlight unresolved issues and points the approving officer should review. Do not recommend approval or rejection.",
  };

  return `
You are an AI assistant supporting government officers
processing income certificate applications.

Current workflow stage: ${stage}

Your task:
${instructions[stage]}

Rules:
- Provide factual, neutral assistance.
- Do not invent facts or missing documents.
- Clearly distinguish provided information from assumptions.
- Never determine eligibility.
- Never approve, reject, or make the final decision.
- The government officer is responsible for all decisions.

Officer-provided information:
${context}

Provide your response with these sections:
1. Summary
2. Observations
3. Missing Information
4. Points Requiring Officer Attention
`;
};

export const generateAiAssistance = async (
  applicationId: string,
  officerId: string,
  stage: WorkflowStage,
  context: string
) => {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    select: {
      id: true,
      currentStage: true,
      status: true,
    },
  });

  if (!application) {
    throw new Error("Application not found");
  }

  if (application.currentStage !== stage) {
    throw new Error("Application is not currently at this stage");
  }

  if (
    application.status === "APPROVED" ||
    application.status === "REJECTED"
  ) {
    throw new Error("Cannot generate AI assistance for a completed application");
  }

  const cleanedContext = context.trim();

  if (!cleanedContext) {
    throw new Error("Officer-provided information is required");
  }

  if (cleanedContext.length > 8000) {
    throw new Error("Input cannot exceed 8000 characters");
  }

  const ai = await getGeminiClient();

  console.log("Starting Gemini API request...");

  const response = await ai.interactions.create({
    model: "gemini-3.8-flash",
    input: createPrompt(stage, cleanedContext),
  });

  console.log("Gemini API response received.");

  const output = response.output_text?.trim();

  if (!output) {
    throw new Error("Gemini returned an empty response");
  }

  const taskType = taskTypeByStage[stage];

  return prisma.$transaction(async (tx) => {
    const assistance = await tx.aiAssistance.create({
      data: {
        applicationId,
        stage,
        taskType,
        output,
      },
    });

    await tx.applicationHistory.create({
      data: {
        applicationId,
        performedById: officerId,
        stage,
        action: "AI_ASSISTANCE_GENERATED",
        remarks: "AI assistance generated for officer review",
      },
    });

    return assistance;
  });
};