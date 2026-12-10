
import { Router } from "express";
import {
  create,
  list,getById
} from "../application/app-controller";
import { authenticate } from "../../middleware/auth-middleware";

const router = Router();

// Create a new application
router.post("/", authenticate, create);

// Get all applications
router.get("/", authenticate, list);
// Get one application by ID
router.get("/:id", authenticate, getById);

export default router;
