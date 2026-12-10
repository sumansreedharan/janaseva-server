import { Router } from "express";
import { authenticate } from "../../middleware/auth-middleware";
import { generateAssistance } from "./ai-controller";

const router = Router();

router.post(
  "/:applicationId/generate",
  authenticate,
  generateAssistance
);

export default router;