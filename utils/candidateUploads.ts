import {
  uploadFileToAzure,
  deleteAzureFile,
} from '../lib/azureBlob.ts';

type UploadedFile = {
  url: string;
  fileName: string;
  originalName: string;
  size: number;
};

export type CandidateUploadResult = {
  image?: UploadedFile;
  cv?: UploadedFile;
  attachments: UploadedFile[];
  blobNames: string[];
};

export async function handleCandidateUploads(
  files: {
    image?: Express.Multer.File[];
    cv?: Express.Multer.File[];
    attachments?: Express.Multer.File[];
  },
  basePath: string
): Promise<CandidateUploadResult> {
  const result: CandidateUploadResult = {
    attachments: [],
    blobNames: [],
  };

  if (files?.image?.[0]) {
    const file = files.image[0];
    const up = await uploadFileToAzure(
      file.buffer,
      `${basePath}/image/${Date.now()}-${file.originalname}`
    );

    result.blobNames.push(up.fileName);
    result.image = {
      url: up.url,
      fileName: up.fileName,
      originalName: file.originalname,
      size: file.size,
    };
  }

  if (files?.cv?.[0]) {
    const file = files.cv[0];
    const up = await uploadFileToAzure(
      file.buffer,
      `${basePath}/cv/${Date.now()}-${file.originalname}`
    );

    result.blobNames.push(up.fileName);
    result.cv = {
      url: up.url,
      fileName: up.fileName,
      originalName: file.originalname,
      size: file.size,
    };
  }

  for (const file of files?.attachments || []) {
    const up = await uploadFileToAzure(
      file.buffer,
      `${basePath}/attachments/${Date.now()}-${file.originalname}`
    );

    result.blobNames.push(up.fileName);
    result.attachments.push({
      url: up.url,
      fileName: up.fileName,
      originalName: file.originalname,
      size: file.size,
    });
  }

  return result;
}

export async function rollbackCandidateUploads(blobNames: string[]) {
  for (const blob of blobNames) {
    try {
      await deleteAzureFile(blob);
    } catch {
      console.log('couldnt delete')
    }
  }
}
