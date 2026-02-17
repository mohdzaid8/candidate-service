import { Request, Response } from 'express';
import { CandidateModel } from '../models/candidate.model.ts';
import mongoose from 'mongoose';

// Experience
export const createExperience = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { isCurrent, ...experienceData } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: "Invalid candidate ID" });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ message: "Candidate not found" });
    }

    if (isCurrent) {
      candidate.experiences?.forEach(exp => {
        exp.isCurrent = false;
      });
    }

    candidate.experiences?.push({
      ...experienceData,
      isCurrent: !!isCurrent,
    });
    await candidate.save();

    return res.json({ success: true, message: 'Experience added successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to add experience' });
  }
};

export const getExperience = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: "Invalid candidate ID" });
    }

    const candidate = await CandidateModel.findById(id).select("experiences");
    if (!candidate) {
      return res.status(404).json({ message: "Candidate not found" });
    }

    return res.json({ success: true, data: candidate.experiences });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch experience' });
  }
};

export const updateExperience = async (req: Request, res: Response) => {
  try {
    const { id, expId } = req.params;
    const { isCurrent, ...updateData } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id as string) || !mongoose.Types.ObjectId.isValid(expId as string)) {
      return res.status(400).json({ message: "Invalid candidate or experience ID" });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ message: "Candidate not found" });
    }

    const experience = (candidate.experiences as any)?.id(expId);
    if (!experience) {
      return res.status(404).json({ message: "Experience not found" });
    }

    if (isCurrent === true) {
      candidate.experiences?.forEach(exp => {
        exp.isCurrent = false;
      });
    }

    Object.assign(experience, {
      ...updateData,
      ...(isCurrent !== undefined && { isCurrent }),
    });

    await candidate.save();
    return res.status(200).json({ data: experience });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update experience' });
  }
};

export const removeExperience = async (req: Request, res: Response) => {
  try {
    const { id, expId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id as string) || !mongoose.Types.ObjectId.isValid(expId as string)) {
      return res.status(400).json({ message: "Invalid candidate or experience ID" });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ message: "Candidate not found" });
    }

    const experience = (candidate.experiences as any)?.id(expId);
    if (!experience) {
      return res.status(404).json({ message: "Experience not found" });
    }

    experience.deleteOne();
    await candidate.save();

    return res.json({ success: true, message: 'Experience removed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to remove experience' });
  }
};

// Education
export const createEducation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { ...educationData } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: 'Invalid candidate ID' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    candidate.educations?.push(educationData);
    await candidate.save();

    return res.json({ success: true, message: 'Education added successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to add education' });
  }
};

export const getEducation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: 'Invalid candidate or education ID' });
    }

    const candidate = await CandidateModel.findById(id).select("educations");
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    return res.json({ success: true, data: candidate.educations });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch education' });
  }
};

export const updateEducation = async (req: Request, res: Response) => {
  try {
    const { id, eduId } = req.params;
    const { ...updateData } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(id as string) || !mongoose.Types.ObjectId.isValid(eduId as string)) {
      return res.status(400).json({ message: 'Invalid candidate or education ID' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    const education = (candidate.educations as any)?.id(eduId);
    if (!education) {
      return res.status(404).json({ success: false, message: 'Education not found' });
    }

    Object.assign(education, updateData);
    await candidate.save();

    return res.status(200).json({ data: education });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update education' });
  }
};

export const removeEducation = async (req: Request, res: Response) => {
  try {
    const { id, eduId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id as string) || !mongoose.Types.ObjectId.isValid(eduId as string)) {
      return res.status(400).json({ message: 'Invalid candidate or education ID' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    const education = (candidate.educations as any)?.id(eduId);
    if (!education) {
      return res.status(404).json({ success: false, message: 'Education not found' });
    }

    education.deleteOne();
    await candidate.save();

    return res.json({ success: true, message: 'Education removed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to remove education' });
  }
};

// Address
export const createAddress = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { ...addressData } = req.body;
    
    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: 'Invalid candidate ID' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    candidate.addresses?.push(addressData);
    await candidate.save();

    return res.json({ success: true, message: 'Address added successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to add address' });
  }
};

export const getAddress = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: 'Invalid candidate or address ID' });
    }

    const candidate = await CandidateModel.findById(id).select("addresses");
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    return res.json({ success: true, data: candidate.addresses });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch address' });
  }
};

export const updateAddress = async (req: Request, res: Response) => {
  try {
    const { id, addressId } = req.params;
    const { ...addressData } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id as string) || !mongoose.Types.ObjectId.isValid(addressId as string)) {
      return res.status(400).json({ message: 'Invalid candidate or address ID' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    const address =  (candidate.addresses as any)?.id(addressId);
    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    Object.assign(address, addressData);
    await candidate.save();

    return res.status(200).json({ data: address });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update address' });
  }
};

export const removeAddress = async (req: Request, res: Response) => {
  try {
    const { id, addressId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id as string) || !mongoose.Types.ObjectId.isValid(addressId as string)) {
      return res.status(400).json({ message: 'Invalid candidate or address ID' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    const address = (candidate.addresses as any)?.id(addressId);
    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    address.deleteOne();
    await candidate.save();

    return res.json({ success: true, message: 'Address removed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to remove address' });
  }
};

// Dependent Data
export const createDependent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { ...dependentData } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: 'Invalid candidate ID' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    candidate.dependents?.push(dependentData);
    await candidate.save();

    return res.json({ success: true, message: 'Dependent added successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to add dependent' });
  }
};

export const getDependent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: 'Invalid candidate or dependent ID' });
    }

    const candidate = await CandidateModel.findById(id).select("dependents");
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    return res.json({ success: true, data: candidate.dependents });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch dependent' });
  }
};

export const updateDependent = async (req: Request, res: Response) => {
  try {
    const { id, dependentId } = req.params;
    const { ...dependentData } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id as string) || !mongoose.Types.ObjectId.isValid(dependentId as string)) {
      return res.status(400).json({ message: 'Invalid candidate or dependent ID' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    const dependent = (candidate.dependents as any)?.id(dependentId);
    if (!dependent) {
      return res.status(404).json({ success: false, message: 'Dependent not found' });
    }

    Object.assign(dependent, dependentData);
    await candidate.save();

    return res.status(200).json({ data: dependent });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update dependent' });
  }
};

export const removeDependent = async (req: Request, res: Response) => {
  try {
    const { id, dependentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id as string) || !mongoose.Types.ObjectId.isValid(dependentId as string)) {
      return res.status(400).json({ message: 'Invalid candidate or dependent ID' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    const dependent = (candidate.dependents as any)?.id(dependentId);
    if (!dependent) {
      return res.status(404).json({ success: false, message: 'Dependent not found' });
    }

    dependent.deleteOne();
    await candidate.save();

    return res.json({ success: true, message: 'Dependent removed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to remove dependent' });
  }
};

// Emergency Contact
export const createEmergencyContact = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { ...contactData } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: 'Invalid candidate ID' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    candidate.emergencyContacts?.push(contactData);
    await candidate.save();

    return res.json({ success: true, message: 'Emergency contact added successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to add emergency contact' });
  }
};

export const getEmergencyContact = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return res.status(400).json({ message: 'Invalid candidate or emergency contact ID' });
    }

    const candidate = await CandidateModel.findById(id).select('emergencyContacts');
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'candidate not found' });
    }

    return res.json({ success: true, data: candidate.emergencyContacts });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch emergency contact' });
  }
};

export const updateEmergencyContact = async (req: Request, res: Response) => {
  try {
    const { id, emergencyContactId } = req.params;
    const { ...contactData } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id as string) || !mongoose.Types.ObjectId.isValid(emergencyContactId as string)) {
      return res.status(400).json({ message: 'Invalid candidate or emergency contact ID' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    const contact = (candidate.emergencyContacts as any)?.id(emergencyContactId);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Emergency contact not found' });
    }

    Object.assign(contact, contactData);
    await candidate.save();

    return res.status(200).json({ data: contact });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update emergency contact' });
  }
};

export const removeEmergencyContact = async (req: Request, res: Response) => {
  try {
    const { id, emergencyContactId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id as string) || !mongoose.Types.ObjectId.isValid(emergencyContactId as string)) {
      return res.status(400).json({ message: 'Invalid candidate or emergency contact ID' });
    }

    const candidate = await CandidateModel.findById(id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }

    const contact = (candidate.emergencyContacts as any)?.id(emergencyContactId);
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Emergency contact not found' });
    }

    contact.deleteOne();
    await candidate.save();

    return res.json({ success: true, message: 'Emergency contact removed successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to remove emergency contact' });
  }
};

export default {
  createExperience,
  getExperience,
  updateExperience,
  removeExperience,
  createEducation,
  getEducation,
  updateEducation,
  removeEducation,
  createAddress,
  getAddress,
  updateAddress,
  removeAddress,
  createDependent,
  getDependent,
  updateDependent,
  removeDependent,
  createEmergencyContact,
  getEmergencyContact,
  updateEmergencyContact,
  removeEmergencyContact,
}