import { Schema, model, Types, Document } from 'mongoose';

export interface FieldDefinition {
  key: string;
  label: string;
  type:
    | 'text'
    | 'number'
    | 'date'
    | 'select'
    | 'textarea'
    | 'email'
    | 'phone'
    | 'url'
    | 'location'
    | 'address'
    | 'status'
    | 'richText'
    | 'multiSelect'
    | 'radio'
    | 'checkbox'
    | 'boolean'
    | 'salary';
  options?: string[];
  dropdownSource?: string;
  isSystem?: boolean;
  required?: boolean;
  visible?: boolean;
  order?: number;
}

export interface FieldCategory {
  name: string;
  fields: FieldDefinition[];
}

export interface FieldConfiguration extends Document {
  organisation: Types.ObjectId;
  entityType: 'client' | 'job' | 'candidate';
  categories: FieldCategory[];
  createdAt: Date;
  updatedAt: Date;
}

const fieldSchema = new Schema<FieldDefinition>(
  {
    key: { type: String, required: true },
    label: { type: String, required: true },
    type: {
      type: String,
      required: true,
      enum: [
        'text',
        'number',
        'date',
        'select',
        'textarea',
        'email',
        'phone',
        'url',
        'location',
        'address',
        'status',
        'richText',
        'multiSelect',
        'radio',
        'checkbox',
        'boolean',
        'salary',
      ],
    },
    options: [String],
    dropdownSource: { type: String, default: 'custom' },
    isSystem: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const categorySchema = new Schema<FieldCategory>(
  {
    name: { type: String, required: true },
    fields: [fieldSchema],
  },
  { _id: false }
);

const fieldConfigurationSchema = new Schema<FieldConfiguration>(
  {
    organisation: {
      type: Schema.Types.ObjectId,
      ref: 'BusinessOrganisation',
      required: true,
    },
    entityType: {
      type: String,
      required: true,
      enum: ['client', 'job', 'candidate'],
    },
    categories: [categorySchema],
  },
  { timestamps: true }
);

fieldConfigurationSchema.index(
  { organisation: 1, entityType: 1 },
  { unique: true }
);

export const FieldConfigurationModel =
  model<FieldConfiguration>('FieldConfiguration', fieldConfigurationSchema);

/*

{
  "_id": "66f1000abc11122233344455",
  "organisation": "66a1000aa111bb22cc33dd44",
  "entityType": "candidate",
  "categories": [
    {
      "name": "Personal Details",
      "fields": [
        {
          "key": "fullName",
          "label": "Full Name",
          "type": "text",
          "required": true,
          "visible": true,
          "order": 1,
          "isSystem": true
        },
        {
          "key": "email",
          "label": "Email Address",
          "type": "email",
          "required": true,
          "visible": true,
          "order": 2,
          "isSystem": true
        },
        {
          "key": "phone",
          "label": "Phone Number",
          "type": "phone",
          "required": false,
          "visible": true,
          "order": 3
        },
        {
          "key": "location",
          "label": "Location",
          "type": "location",
          "visible": true,
          "order": 4
        }
      ]
    },
    {
      "name": "Professional Details",
      "fields": [
        {
          "key": "currentTitle",
          "label": "Current Job Title",
          "type": "text",
          "visible": true,
          "order": 10
        },
        {
          "key": "experienceYears",
          "label": "Experience (Years)",
          "type": "number",
          "visible": true,
          "order": 11
        },
        {
          "key": "skills",
          "label": "Skills",
          "type": "multiSelect",
          "options": ["React", "Node.js", "MongoDB", "Next.js"],
          "visible": true,
          "order": 12
        },
        {
          "key": "expectedCtc",
          "label": "Expected CTC",
          "type": "salary",
          "visible": true,
          "order": 13
        }
      ]
    },
    {
      "name": "Compliance",
      "fields": [
        {
          "key": "gdprConsent",
          "label": "GDPR Consent",
          "type": "boolean",
          "required": true,
          "visible": true,
          "order": 20
        }
      ]
    }
  ],
  "createdAt": "2026-02-09T08:00:00.000Z",
  "updatedAt": "2026-02-09T08:00:00.000Z"
}

*/