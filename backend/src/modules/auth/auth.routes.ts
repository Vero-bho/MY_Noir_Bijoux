import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import * as authController from "./auth.controller";

const router = Router();

router.get("/me", requireAuth, authController.me);

export default router;
