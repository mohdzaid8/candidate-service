import { Request, Response } from 'express';
import { CandidateModel } from '../models/candidate.model.ts';
import mongoose from 'mongoose';

export const moveCandidateStage = async (req: Request, res: Response) => {
  try {

  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to move candidate through stage' });
  }
}

export default {
  moveCandidateStage,
}