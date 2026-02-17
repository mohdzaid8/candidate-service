import { Router } from "express";
import {
  getCandidateFieldConfig,
  updateCandidateFieldConfig,
} from "../controllers/candidateFieldConfig.controller.tsx";

const router = Router();

router.get("/:memberId", getCandidateFieldConfig);
router.patch("/:memberId", updateCandidateFieldConfig);

export default router;