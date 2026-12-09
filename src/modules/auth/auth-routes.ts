
import { Router } from "express";
import { login,getMe } from "../auth/auth-controller";
import { authenticate } from "../../middleware/auth-middleware";

const router = Router();

router.post("/login", login);
router.get("/me", authenticate, getMe);

export default router;
