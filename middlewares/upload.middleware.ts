import multer from 'multer';

const storage = multer.memoryStorage();

export const upload = multer({ storage });

export const uploadCandidateFiles = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'cv', maxCount: 1 },
  { name: 'attachments', maxCount: 10 },
]);
