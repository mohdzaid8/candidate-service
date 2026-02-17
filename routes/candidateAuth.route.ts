import { Router } from "express";
import {
  googleCandidateLogin,
  getCandidateProfile
} from "../controllers/candidateAuth.controller.tsx";
import { isAuthenticated } from "../middlewares/auth.middleware.ts";

const router = Router();

router.post("/google", googleCandidateLogin);
router.get("/me", isAuthenticated, getCandidateProfile);

export default router;