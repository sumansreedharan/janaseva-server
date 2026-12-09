import { Router } from "express";
import { advance, decide,getHistory } from "../../modules/workflow/workflow-controller";
import { authenticate, authorizeRoles } from "../../middleware/auth-middleware";

const router = Router();

// Move application to the next workflow stage
router.patch("/:applicationId/advance", authenticate, advance);

// Approve, reject, or return an application
router.patch(
  "/:applicationId/decision",
  authenticate,
  authorizeRoles("ADMIN", "APPROVING_OFFICER"),
  decide,
);

router.get(
  "/:applicationId/history",
  authenticate,
  getHistory
);

export default router;
