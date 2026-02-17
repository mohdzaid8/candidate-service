import { BlobServiceClient } from '@azure/storage-blob';
import mime from 'mime-types';
import dotenv from 'dotenv';

dotenv.config();

const AZURE_STORAGE_CONNECTION_STRING = process.env.AZURE_STORAGE_CONNECTION_STRING;
const CONTAINER_NAME = process.env.AZURE_CONTAINER_NAME;
if (!AZURE_STORAGE_CONNECTION_STRING || !CONTAINER_NAME) {
  throw new Error('Missing AZURE_STORAGE_CONNECTION_STRING or AZURE_CONTAINER_NAME');
}

const blobServiceClient = BlobServiceClient.fromConnectionString(AZURE_STORAGE_CONNECTION_STRING);

const containerClient = blobServiceClient.getContainerClient(CONTAINER_NAME);

function sanitizeFileName(name = ''): string {
  return String(name)
    .toLowerCase()
    .replace(/[ ,:]/g, '-')
    .replace(/[^a-z0-9._-]/g, '') // strict filename chars only
    .replace(/-+/g, '-')
    .trim();
}

function guessContentType(filename: string): string {
  return (mime.lookup(filename) as string) || 'application/octet-stream';
}

export function buildBlobPath(
  folder: string,
  originalFilename: string
): string {
  const ts = Date.now();
  const safeFile = sanitizeFileName(originalFilename);
  return `${folder}/${ts}-${safeFile}`;
}

export async function uploadFileToAzure( buffer: Buffer, blobPath: string ): Promise<{ fileName: string; url: string }> {
  try {
    const blockBlobClient =
      containerClient.getBlockBlobClient(blobPath);

    await blockBlobClient.uploadData(buffer, {
      blobHTTPHeaders: {
        blobContentType: guessContentType(blobPath),
      },
    });

    return {
      fileName: blobPath,
      url: blockBlobClient.url,
    };
  } catch (error) {
    console.error('[AZURE] Upload failed:', error);
    throw error;
  }
}

export async function deleteAzureFile(blobName?: string): Promise<void> {
  try {
    if (!blobName) return;

    const blockBlobClient =
      containerClient.getBlockBlobClient(blobName);

    const exists = await blockBlobClient.exists();
    if (!exists) return;

    await blockBlobClient.delete();
  } catch (error) {
    console.error('[AZURE] Delete failed:', error);
    throw error;
  }
}

export async function downloadFileFromAzure(blobName: string) {
  try {
    const blockBlobClient =
      containerClient.getBlockBlobClient(blobName);

    return await blockBlobClient.download(0);
  } catch (error) {
    console.error('[AZURE] Download failed:', error);
    throw error;
  }
}
