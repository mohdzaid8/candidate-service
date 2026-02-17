import axios from 'axios';

const RECRUITER_SERVICE_URL = process.env.RECRUITER_SERVICE_URL;

export async function fetchCandidateApplications(candidateId: string) {
  const { data } = await axios.get(
    `${RECRUITER_SERVICE_URL}/applications/by-candidate/${candidateId}`
  );

  return data.jobs;
}

export async function assignCandidateToJob(payload: {
  candidateId: string;
  jobId: string;
  performedBy?: string;
  source: 'direct' | 'job-board' | 'referral';
}) {
  const { data } = await axios.post(
    `${RECRUITER_SERVICE_URL}/applications/assign`,
    payload
  );

  return data;
}