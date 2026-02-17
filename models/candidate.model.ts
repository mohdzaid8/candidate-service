import { Schema, model, Types, Document } from 'mongoose';

export interface Salary {
  amount?: number;
  currency?: string;
  duration?: 'hourly' | 'daily' | 'weekly' | 'monthly' | 'annually';
  type?: 'permanent' | 'temporary' | 'contract' | 'intern';
}

export interface Education {
  school?: string;
  specialization?: string;
  degree?: string;
  startDate?: Date;
  endDate?: Date;
  isCurrentlyStudying?: boolean;
  finalGrade?: string;
  scoreType?: string;
  location?: string;
  description?: string;
}

export interface Experience {
  title?: string;
  company?: string;
  startDate?: Date;
  endDate?: Date;
  isCurrent?: boolean;
  salary?: Salary;
  location?: string;
  description?: string;
}

export interface Address {
  addressType?: 'permanent' | 'current' | 'home' | 'office' | 'other';
  addressLine1?: string;
  addressLine2?: string;
  subDistrict?: string;
  district?: string;
  province?: string;
  country?: string;
  postcode?: string;
  landline?: string;
}

export interface Dependent {
  name?: string;
  relationship?: string;
  gender?: string;
  dob?: Date;
  phone?: string;
  address?: string;
}

export interface EmergencyContact {
  name?: string;
  relationship?: string;
  mobile?: string;
  work?: string;
  landline?: string;
  email?: string;
  address?: string;
}

export interface CV {
  type?: 'Resume';
  url?: string;
  fileName?: string;
  originalName?: string;
  size?: number;
  uploadedAt?: Date;
  isActive?: boolean;
}

export interface Candidate extends Document {
  fullName: string;
  email?: string;
  phoneNumber?: string;
  skype?: string;
  otherContact?: string;

  image?: string;
  location?: string;
  address?: string;
  description?: string;
  gender?: 'male' | 'female' | 'other';
  dob?: Date;
  nationalities?: string[];
  reference?: string;
  referenceName?: string;

  currentDepartment?: string;
  industry?: string;
  yearsOfExperience?: 'no experience' | 'less than 1 year' | '1 year to 20+ years';

  noticePeriod?: string;
  expectedSalary?: Salary;
  expectedBenefits?: string;

  languages?: string[];
  skills?: string[];
  tags?: string[];

  gdprConsent?: string;

  experiences?: Experience[];
  educations?: Education[];
  addresses?: Address[];
  emergencyContacts?: EmergencyContact[];
  dependents?: Dependent[];

  jobs?: Types.ObjectId[];
  cv?: CV[];

  organisation: Types.ObjectId;
  client?: Types.ObjectId;
  team?: Types.ObjectId;
  recruitedBy?: Types.ObjectId;

  customFields?: { key: string; value: any }[];

  loginType?: 'google' | 'email';
  googleId?: string;
  password?: string;
  isEmailVerified?: boolean;
  lastLoginAt?: Date;
  createdVia?: 'manual' | 'career-page' | 'job-board' | 'import';

  archived?: boolean;
  archivedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const salarySchema = new Schema<Salary>(
  {
    amount: Number,
    currency: String,
    duration: {
      type: String,
      enum: ['hourly', 'daily', 'weekly', 'monthly', 'annually'],
    },
    type: {
      type: String,
      enum: ['permanent', 'temporary', 'contract', 'intern'],
    },
  },
  { _id: false }
);

const educationSchema = new Schema<Education>(
  {
    school: String,
    specialization: String,
    degree: String,
    startDate: Date,
    endDate: Date,
    isCurrentlyStudying: Boolean,
    finalGrade: String,
    scoreType: String,
    location: String,
    description: String,
  }
);

const experienceSchema = new Schema<Experience>(
  {
    title: String,
    company: String,
    startDate: Date,
    endDate: Date,
    isCurrent: Boolean,
    salary: salarySchema,
    location: String,
    description: String,
  }
);

const addressSchema = new Schema<Address>(
  {
    addressType: {
      type: String,
      enum: ['permanent', 'current', 'home', 'office', 'other'],
    },
    addressLine1: String,
    addressLine2: String,
    subDistrict: String,
    district: String,
    province: String,
    country: String,
    postcode: String,
    landline: String,
  }
);

const dependentSchema = new Schema<Dependent>(
  {
    name: String,
    relationship: String,
    gender: String,
    dob: Date,
    phone: String,
    address: String,
  }
);

const emergencyContactSchema = new Schema<EmergencyContact>(
  {
    name: String,
    relationship: String,
    mobile: String,
    work: String,
    landline: String,
    email: String,
    address: String,
  }
);

const candidateSchema = new Schema<Candidate>(
  {
    fullName: { type: String, required: true },

    email: { type: String, lowercase: true, trim: true, index: true },
    phoneNumber: { type: String, index: true },
    skype: String,
    otherContact: String,

    image: String,
    location: String,
    address: String,
    description: String,
    gender: { type: String, enum: ['male', 'female', 'other'] },
    dob: Date,
    nationalities: [String],
    reference: String,
    referenceName: String,

    currentDepartment: String,
    industry: String,

    yearsOfExperience: {
      type: String,
      enum: ['no experience', 'less than 1 year', '1 year to 20+ years'],
    },

    noticePeriod: String,
    expectedSalary: salarySchema,
    expectedBenefits: String,

    languages: [String],
    skills: [String],
    tags: [String],

    gdprConsent: { type: String, default: 'Pending' },

    experiences: [experienceSchema],
    educations: [educationSchema],
    addresses: [addressSchema],
    emergencyContacts: [emergencyContactSchema],
    dependents: [dependentSchema],

    jobs: [{ type: Schema.Types.ObjectId, ref: 'Job' }],

    cv: [
      {
        type: { type: String, enum: ['Resume'], default: 'Resume' },
        url: String,
        fileName: String,
        originalName: String,
        size: Number,
        uploadedAt: { type: Date, default: Date.now },
        isActive: { type: Boolean, default: true },
      },
    ],

    organisation: {
      type: Schema.Types.ObjectId,
      ref: 'BusinessOrganisation',
      required: true,
      index: true,
    },

    client: { type: Schema.Types.ObjectId, ref: 'Client', index: true },
    team: { type: Schema.Types.ObjectId, ref: 'Team', index: true },
    recruitedBy: { type: Schema.Types.ObjectId, ref: 'Member' },

    customFields: [
      {
        key: { type: String, required: true },
        value: Schema.Types.Mixed,
      },
    ],

    loginType: { type: String, enum: ['google', 'email'], default: 'email' },
    googleId: { type: String, index: true, sparse: true },
    password: { type: String, select: false },
    isEmailVerified: { type: Boolean, default: false },
    lastLoginAt: Date,
    createdVia: {
      type: String,
      enum: ['manual', 'career-page', 'job-board', 'import'],
      default: 'manual',
    },

    archived: { type: Boolean, default: false, index: true },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

candidateSchema.index({ organisation: 1, email: 1 }, { unique: true, sparse: true });
candidateSchema.index({ googleId: 1 }, { unique: true, sparse: true });
candidateSchema.index({ organisation: 1, archived: 1 });
candidateSchema.index({ team: 1, archived: 1 });

export const CandidateModel = model<Candidate>('Candidate', candidateSchema);

export function validateAgainstFieldConfig(
  payload: Record<string, any>,
  fieldConfig: any
) {
  for (const category of fieldConfig.categories) {
    for (const field of category.fields) {
      const value = payload[field.key];
 
      // required check
      if (
        field.required &&
        (value === undefined || value === null || value === '')
      ) {
        throw new Error(`Field "${field.label}" is required`);
      }

      if (value === undefined) continue;

      switch (field.type) {
        case 'number':
          if (typeof value !== 'number') {
            throw new Error(`"${field.label}" must be a number`);
          }
          break;

        case 'boolean':
          if (typeof value !== 'boolean') {
            throw new Error(`"${field.label}" must be boolean`);
          }
          break;

        case 'multiSelect':
          if (!Array.isArray(value)) {
            throw new Error(`"${field.label}" must be an array`);
          }
          break;

        case 'email':
          if (!/^\S+@\S+\.\S+$/.test(String(value))) {
            throw new Error(`"${field.label}" must be a valid email`);
          }
          break;
      }
    }
  }
}

/*

{
  "_id": "66b9a3e4f4b1a9c1f1234567",
 
  "fullName": "Mohd Zaid",
  "email": "zaid@example.com",
  "phoneNumber": "+91 9795372555",
  "skype": "zaid.skype",
  "otherContact": "https://linkedin.com/in/mohd-zaid",

  "image": "https://cdn.example.com/candidates/zaid/profile.jpg",
  "location": "Raebareli, Uttar Pradesh, India",
  "address": "Raebareli, UP, India",
  "description": "Full Stack Developer with strong MERN and AI integration experience.",
  "gender": "male",
  "dob": "2002-06-15T00:00:00.000Z",
  "nationalities": ["Indian"],
  "reference": "Employee referral",
  "referenceName": "Amit Sharma",

  "currentDepartment": "Engineering",
  "industry": "Software",
  "yearsOfExperience": "1 year to 20+ years",

  "noticePeriod": "30 days",
  "expectedSalary": {
    "amount": 1200000,
    "currency": "INR",
    "duration": "annually",
    "type": "permanent"
  },
  "expectedBenefits": "Health insurance, remote work, ESOPs",

  "languages": ["English", "Hindi"],
  "skills": ["React", "Node.js", "MongoDB", "Next.js", "AI APIs"],
  "tags": ["mern", "fullstack", "ai"],
  "gdprConsent": "Accepted",

  "experiences": [
    {
      "title": "Backend Developer",
      "company": "IntelliStack",
      "startDate": "2025-05-01T00:00:00.000Z",
      "endDate": "2025-06-30T00:00:00.000Z",
      "isCurrent": false,
      "location": "Remote",
      "description": "Built scalable APIs, integrated multiple AI models, and optimized DB queries."
    }
  ],

  "educations": [
    {
      "school": "Indira Gandhi National Open University",
      "degree": "BCA",
      "specialization": "Computer Applications",
      "startDate": "2022-01-01T00:00:00.000Z",
      "endDate": "2025-01-01T00:00:00.000Z",
      "location": "India"
    }
  ],

  "addresses": [
    {
      "addressType": "permanent",
      "addressLine1": "House No. 21",
      "district": "Raebareli",
      "province": "Uttar Pradesh",
      "country": "India",
      "postcode": "229001"
    }
  ],

  "emergencyContacts": [
    {
      "name": "Father",
      "relationship": "Father",
      "mobile": "+91 9XXXXXXXXX"
    }
  ],

  "dependents": [
    {
      "name": "Mother",
      "relationship": "Mother"
    }
  ],

  "jobs": [
    "66c3000cc333dd44ee55ff66"
  ],

  "cv": [
    {
      "type": "Resume",
      "url": "https://cdn.example.com/candidates/zaid/resume.pdf",
      "fileName": "zaid_resume.pdf",
      "originalName": "Mohd_Zaid_Resume.pdf",
      "size": 245632,
      "uploadedAt": "2026-02-09T08:12:00.000Z",
      "isActive": true
    }
  ],

  "customFields": [
    {
      "key": "githubProfile",
      "value": "https://github.com/MohdZaid259"
    },
    {
      "key": "preferredWorkType",
      "value": "Remote"
    }
  ],

  "organisation": "66a1000aa111bb22cc33dd44",
  "client": "66a2000bb222cc33dd44ee55",
  "team": "66a3000cc333dd44ee55ff66",
  "recruitedBy": "66a4000dd444ee55ff667788",

  "loginType": "email",
  "googleId": null,
  "isEmailVerified": true,
  "lastLoginAt": "2026-02-08T12:30:00.000Z",
  "createdVia": "manual",

  "archived": false,
  "archivedAt": null,

  "createdAt": "2026-02-07T10:15:00.000Z",
  "updatedAt": "2026-02-09T08:12:00.000Z"
}

*/