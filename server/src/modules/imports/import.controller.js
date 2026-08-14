import { importService } from './import.service.js';
import { assertValidXlsxSignature } from './upload.middleware.js';
import { storeUploadedWorkbook } from './lib/file-storage.js';
import { sendSuccess } from '../../utils/response.js';
import { ValidationError } from '../../shared/errors/AppError.js';

export const importController = {
  async create(req, res) {
    if (!req.file) throw new ValidationError('No file was uploaded (expected multipart field "file").');
    assertValidXlsxSignature(req.file.buffer);

    const { storedFileName, filePath, fileHash, fileSizeBytes } = await storeUploadedWorkbook(req.file.buffer);
    const batch = await importService.stageUpload({
      filePath,
      fileName: req.file.originalname,
      storedFileName,
      fileHash,
      fileSizeBytes,
      createdBy: req.requestId ?? null,
    });
    sendSuccess(res, batch, { status: 201 });
  },

  async list(req, res) {
    const result = await importService.listBatches(req.query);
    sendSuccess(res, result.items, { meta: result.meta });
  },

  async getOne(req, res) {
    const batch = await importService.getBatch(req.params.publicId);
    sendSuccess(res, batch);
  },

  async preview(req, res) {
    const result = await importService.getPreview(req.params.publicId, req.query);
    sendSuccess(res, result.items, { meta: { ...result.meta, batch: result.batch } });
  },

  async errors(req, res) {
    const result = await importService.getErrors(req.params.publicId, req.query);
    sendSuccess(res, result);
  },

  async commit(req, res) {
    const result = await importService.commitBatch(req.params.publicId);
    sendSuccess(res, result);
  },

  async cancel(req, res) {
    const batch = await importService.cancelBatch(req.params.publicId);
    sendSuccess(res, batch);
  },
};
