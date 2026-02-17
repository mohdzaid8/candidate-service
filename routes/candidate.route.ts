import { Router } from "express";
import {
  createCandidate,
  updateCandidate,
  archiveCandidate,
  restoreCandidate,
  getAllCandidates,
  getCandidateById,
  getJobsOfCandidate
} from "../controllers/candidate.controller.tsx";
import { uploadCandidateFiles } from '../middlewares/upload.middleware.ts';

const router = Router();

router.post("/", uploadCandidateFiles, createCandidate);
router.patch("/:id", uploadCandidateFiles, updateCandidate);
router.patch("/:id/archive", archiveCandidate);
router.put("/restore/:id", restoreCandidate);
router.get("/", getAllCandidates);
router.get("/:id", getCandidateById);
router.get("/:id/jobs", getJobsOfCandidate);

export default router;