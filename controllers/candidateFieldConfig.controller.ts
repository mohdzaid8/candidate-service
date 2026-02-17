import { Request, Response } from 'express';
import { CandidateModel } from '../models/candidate.model.ts';
import mongoose from 'mongoose';

export const getCandidateFieldConfig = async (req: Request, res: Response) => {
  try {
    
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get candidate field config' });
  }
}

export const updateCandidateFieldConfig = async (req: Request, res: Response) => {
  try {
    
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update candidate field config' });
  }
}

export default {
  getCandidateFieldConfig,
  updateCandidateFieldConfig,
}