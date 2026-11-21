import { Router } from "express";

import { optionalAuth } from "../../middleware/auth";
import { runValidation } from "../../middleware/validate";
import * as buildsController from "./builds.controller";
import { createBuildRules } from "./builds.validation";

const router = Router();

router.post("/", optionalAuth, createBuildRules, runValidation, buildsController.create);
router.get("/:id", optionalAuth, buildsController.getById);

export default router;
