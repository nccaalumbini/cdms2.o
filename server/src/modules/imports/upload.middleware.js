import multer from 'multer';
import { ValidationError } from '../../shared/errors/AppError.js';

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25MB — generous for a ~2,000-row workbook, bounded against abuse.
const ALLOWED_EXTENSION = '.xlsx';
const ALLOWED_MIME_TYPES = new Set([
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/octet-stream', // some browsers/OSes send this for .xlsx; extension + signature check below cover it
]);
// XLSX is a ZIP container — every valid file starts with the ZIP local-file-header magic bytes.
const ZIP_SIGNATURE = Buffer.from([0x50, 0x4b, 0x03, 0x04]);

const storage = multer.memoryStorage();

export const uploadWorkbookMiddleware = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 },
  fileFilter(req, file, cb) {
    const nameLower = (file.originalname || '').toLowerCase();
    if (!nameLower.endsWith(ALLOWED_EXTENSION)) {
      cb(new ValidationError('Only .xlsx files are accepted.'));
      return;
    }
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new ValidationError('Unrecognized file type for upload.'));
      return;
    }
    cb(null, true);
  },
}).single('file');

/** Verifies the uploaded buffer actually begins with the ZIP/XLSX magic bytes — the
 * extension and declared MIME type are both attacker-controlled and prove nothing on
 * their own. */
export function assertValidXlsxSignature(buffer) {
  if (!buffer || buffer.length < ZIP_SIGNATURE.length || !buffer.subarray(0, 4).equals(ZIP_SIGNATURE)) {
    throw new ValidationError('The uploaded file does not have a valid XLSX signature.');
  }
}
