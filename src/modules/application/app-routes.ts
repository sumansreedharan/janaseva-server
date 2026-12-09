
import { Router } from "express";
import {
  create,
  list,
} from "../application/app-controller";
import { authenticate } from "../../middleware/auth-middleware";

const router = Router();

// Create a new application
router.post("/", authenticate, create);

// Get all applications
router.get("/", authenticate, list);

export default router;
