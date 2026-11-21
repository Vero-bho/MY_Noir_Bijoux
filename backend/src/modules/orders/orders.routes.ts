import { Router } from "express";

import { optionalAuth, requireAuth } from "../../middleware/auth";
import { runValidation } from "../../middleware/validate";
import * as ordersController from "./orders.controller";
import { createOrderRules } from "./orders.validation";

const router = Router();

router.get("/mine", requireAuth, ordersController.listMine);
router.post("/", optionalAuth, createOrderRules, runValidation, ordersController.create);

export default router;
