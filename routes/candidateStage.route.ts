import { Router } from "express";
import {
  moveCandidateStage
} from "../controllers/candidateStage.controller.tsx";

const router = Router();

router.post("/:applicationId/move-stage", moveCandidateStage);

export default router;