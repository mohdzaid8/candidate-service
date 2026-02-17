import { Request, Response } from 'express';
import { CandidateModel } from '../models/candidate.model.ts';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

export function generateCandidateToken(candidate: any) {
  return jwt.sign(
    {
      candidateId: candidate._id,
      organisation: candidate.organisation,
      type: 'candidate',
    },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' }
  );
}

export const googleCandidateLogin = async (req: Request, res: Response) => {
  try {
    const { googleId, email, name, phone } = req.body;
    if (!googleId || !email) {
      return res.status(400).json({ success: false, message: 'googleId and email are required' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const organisation = req.user?.organisation;
    if (!organisation) {
      return res.status(400).json({ success: false, message: 'Organisation context missing' });
    }

    let candidate = await CandidateModel.findOne({
      email: normalizedEmail,
      organisation,
      archived: false,
    });
    
    if (!candidate) {
      candidate = await CandidateModel.create({
        fullName: name || '',
        email: normalizedEmail,
        phoneNumber: phone,
        organisation,
        recruitedBy: req.user?._id || null,
        loginType: 'google',
        googleId,
        isEmailVerified: true,
        createdVia: 'career-page',
        lastLoginAt: new Date(),
      });
    } else {
      candidate.googleId = googleId;
      candidate.loginType = 'google';
      candidate.isEmailVerified = true;
      candidate.lastLoginAt = new Date();
      if (!candidate.fullName && name) {
        candidate.fullName = name;
      }
      if (!candidate.phoneNumber && phone) {
        candidate.phoneNumber = phone;
      }
      await candidate.save();
    }

    const token = generateCandidateToken(candidate);

    return res.status(200).json({ success: true, message: 'Candidate authenticated', token });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to login with Google' });
  }
}

export const getCandidateProfile = async (req: Request, res: Response) => {
  try {
    const candidateId = req.user?.candidateId;
    if (!candidateId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const candidate = await CandidateModel.findById(candidateId);
    if (!candidate || candidate.archived) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    return res.status(200).json({ success: true, candidate });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to candidate profile' });
  }
}
