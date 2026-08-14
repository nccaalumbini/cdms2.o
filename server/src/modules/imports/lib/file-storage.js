import { createHash, randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Outside any directory the app ever serves statically (this app serves no static
// directory at all — see app.js) and outside the source tree that gets deployed/read
// elsewhere. Server-generated filenames only; the original filename is never used on disk.
export const IMPORTS_STORAGE_DIR = path.join(__dirname, '..', '..', '..', '..', 'uploads', 'imports');

export function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

export async function storeUploadedWorkbook(buffer) {
  await mkdir(IMPORTS_STORAGE_DIR, { recursive: true });
  const storedFileName = `${randomUUID()}.xlsx`;
  const filePath = path.join(IMPORTS_STORAGE_DIR, storedFileName);
  await writeFile(filePath, buffer);
  return { storedFileName, filePath, fileHash: sha256(buffer), fileSizeBytes: buffer.length };
}
