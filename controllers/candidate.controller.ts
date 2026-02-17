import { Request, Response } from 'express';
import { CandidateModel, validateAgainstFieldConfig } from '../models/candidate.model.ts';
import { FieldConfigurationModel } from '../models/fieldConfiguration.model.ts';
import mongoose from 'mongoose';
import {
  handleCandidateUploads,
  rollbackCandidateUploads,
} from '../utils/candidateUploads.tsx';
import { fetchCandidateApplications } from '../clients/application.client.ts';

export function normalizeEntityInput(payload: Record<string, any>) {
  const fields: Record<string, any> = {};

  for (const [key, value] of Object.entries(payload)) {
    if (value !== undefined) {
      fields[key] = value;
    }
  }
  return { fields };
}

export const createCandidate = async ( req: Request, res: Response ) => {
  let uploads;

  try {
    const { fields } = normalizeEntityInput(req.body);
    const { organisationId, memberId, teamId } = req.user; // gateway-service will append user in req

   const existing = await CandidateModel.findOne({
      organisation: organisationId, 
      'field.email': fields?.email,
      archived: false,
    });
    if (existing) {
      return res.status(409).json({ success: false, error: 'Candidate with this email already exists' });
    }

    const fieldConfig = await FieldConfigurationModel.findOne({
      organisation: organisationId,
      entityType: 'candidate',
    });
    if (!fieldConfig) {
      return res.status(400).json({ error: 'Field configuration missing' });
    }

    validateAgainstFieldConfig(fields, fieldConfig);

    uploads = await handleCandidateUploads(
      req.files as any,
      `candidate/${organisationId}/${Date.now()}`
    );

    const candidate = await CandidateModel.create({
      organisation: organisationId,
      team: teamId,
      recruitedBy: memberId,
      image: uploads.image?.url,
      cv: uploads.cv ? [{ ...uploads.cv, isActive: true }] : [],
      attachments: uploads.attachments,
      fields,
    });
    if(!candidate){
      return res.status(500).json({ success: false, message: 'Failed to create candidate' });
    }

    /*
    Recruiter service will do -

    - assignCandidateToJob
    POST /recruiter-service/job-applications
    Creates JobApplication, Links Job ↔ Candidate, Create Resume, Determines Client from Job, Sends emails, Logs history

    - createCandidateConnection
    POST /recruiter-service/candidate-connections
    Establish connection between Candidate and Recruiter
     */
    res.status(201).json({ success: true, data: candidate });
  } catch (error) {
    if (uploads?.blobNames) {
      await rollbackCandidateUploads(uploads.blobNames);
    }

    res.status(500).json({ success: false, message: 'Failed to create candidate' });
  }
};

export const updateCandidate = async ( req: Request, res: Response ) => {
  try {
    const { id } = req.params;
    const { fields } = req.body;
    if (!fields) {
      return res.status(400).json({ error: 'Fields are required' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const fieldConfig = await FieldConfigurationModel.findOne({
      organisation: candidate.organisation,
      entityType: 'candidate',
    });
    if (!fieldConfig) {
      return res.status(400).json({ error: 'Field configuration missing' });
    }

    validateAgainstFieldConfig(fields, fieldConfig);

    candidate.fields = { ...candidate.fields, ...fields };
    await candidate.save();

    return res.json({ success: true, candidateId: candidate._id });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update candidate' });
  }
};

export const archiveCandidate = async ( req: Request, res: Response ) => {
  try {
    const { id } = req.params;

    const candidate = await CandidateModel.findOneAndUpdate(
      { _id: id, archivedAt: null },
      { archivedAt: new Date(), archived: true },
      { new: true }
    );
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found or already archived' });
    }

    res.json({ success: true, message: 'Candidate archived successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to archive candidate' });
  }
};

export const restoreCandidate = async ( req: Request, res: Response ) => {
  try {
    const { id } = req.params;

    const candidate = await CandidateModel.findOneAndUpdate(
      { _id: id, archivedAt: { $ne: null } },
      { archivedAt: null, archived: false },
      { new: true }
    );
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found or not archived' });
    }

    res.json({ success: true, message: 'Candidate restored successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to restore candidate' });
  }
};

export const getAllCandidates = async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Number(req.query.limit) || 25);
    const skip = (page - 1) * limit;
    const search = (req.query.q || '').trim();

    const { organisationId } = req.user;

    const filter: any = {
      organisation: organisationId,
      archived: false,
    };
    if (search) {
      filter.$or = [
        { 'fields.fullName': { $regex: search, $options: 'i' } },
        { 'fields.email': { $regex: search, $options: 'i' } },
        { 'fields.phoneNumber': { $regex: search, $options: 'i' } },
      ];
    }
    
    const [items, total] = await Promise.all([
      CandidateModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      CandidateModel.countDocuments(filter),
    ]);

    res.json({ success: true, items, total, page, limit });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch candidates' });
  }
};

export const getCandidateById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const candidate = await CandidateModel.findById(id).lean();
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    return res.json({ success: true, data: candidate });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch candidate' });
  }
};

export const getJobsOfCandidate = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if(!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ success: false, message: 'Invalid candidate ID' });
    } 
  
    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    const applications = await fetchCandidateApplications(id);

    return { success: true, candidateId: id, jobs: applications };
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get jobs of candidate' });
  }
}

export default { 
  createCandidate, 
  updateCandidate, 
  archiveCandidate, 
  restoreCandidate, 
  getAllCandidates, 
  getCandidateById,
  getJobsOfCandidate
};

/* 
// recruiter-service/controllers/application.controller.ts
export async function getApplicationsByCandidate(req, res) {
  const { candidateId } = req.params;

  const applications = await JobApplication.find({
    candidate: candidateId,
    archived: false,
    status: { $ne: 'withdrawn' },
  })
    .populate({ path: 'job', select: 'title.value _id status.value client' })
    .populate({ path: 'stage', select: 'label key _id' })
    .lean();

  const jobs = applications.map(app => ({
    _id: app.job?._id,
    applicationId: app._id,
    jobId: app.job?._id,
    jobTitle: app.job?.title?.value,
    status: app.status,
    stageId: app.stage?._id,
    stageKey: app.stage?.key,
    stageLabel: app.stage?.label,
    appliedAt: app.appliedAt,
  }));

  res.json({ jobs });
}
*/

// login candidate (gateway-serivce)
// get all jobs
// apply to job
// chatting
