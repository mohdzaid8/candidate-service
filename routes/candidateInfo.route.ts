import { Router } from "express";
import {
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
} from "../controllers/candidateInfo.controller.tsx";

const router = Router();

// Address 
router.post("/address", createAddress);
router.get("/:id/address", getAddress);
router.patch("/:id/address/:addressId", updateAddress);
router.delete("/:id/address/:addressId", removeAddress); 

// Experience 
router.post("/:id/experience", createExperience);
router.get("/:id/experience", getExperience);
router.patch("/:id/experience/:expId", updateExperience);
router.delete("/:id/experience/:expId", removeExperience);

// Education 
router.post("/:id/education", createEducation);
router.get("/:id/education", getEducation);
router.patch("/:id/education/:eduId", updateEducation);
router.delete("/:id/education/:eduId", removeEducation);

// Dependent Data 
router.post("/:id/dependent", createDependent);
router.get("/:id/dependent", getDependent);
router.patch("/:id/dependent/:depId", updateDependent);
router.delete("/:id/dependent/:depId", removeDependent);

// Emergency Contact 
router.post("/:id/emergency-contact", createEmergencyContact);
router.get("/:id/emergency-contact", getEmergencyContact);
router.patch("/:id/emergency-contact/:contactId", updateEmergencyContact);
router.delete("/:id/emergency-contact/:contactId", removeEmergencyContact);

export default router;
