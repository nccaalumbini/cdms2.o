import { randomUUID } from 'node:crypto';
import { importRepository } from './import.repository.js';
import { parseWorkbook } from './lib/workbook-parser.js';
import { processRow } from './lib/row-processor.js';
import { buildReferenceCache } from './lib/reference-loader.js';
import { DuplicateDetector } from './lib/duplicate-detector.js';
import { commitRow } from './lib/commit-row.js';
import { pool, withTransaction } from '../../config/database.js';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError.js';
import { IMPORT_STATUS, IMPORT_ROW_STATUS, IMPORT_ROW_DUPLICATE_STATUS } from '../../config/constants.js';

function toBatchDto(row) {
  return {
    id: row.public_id,
    fileName: row.file_name,
    status: row.status,
    totalRows: row.total_rows,
    validRows: row.valid_rows,
    warningRows: row.warning_rows,
    errorRows: row.error_rows,
    insertedRows: row.inserted_rows,
    updatedRows: row.updated_rows,
    skippedRows: row.skipped_rows,
    duplicateRows: row.duplicate_rows,
    fileSizeBytes: row.file_size_bytes,
    createdBy: row.created_by,
    createdAt: row.created_at,
    completedAt: row.completed_at,
  };
}

async function requireBatch(publicId) {
  const batch = await importRepository.findBatchByPublicId(publicId);
  if (!batch) throw new NotFoundError('Import batch not found.');
  return batch;
}

export const importService = {
  /**
   * Parses and stages an already-validated, server-stored workbook copy. Never touches
   * the original uploaded/source file beyond reading it. Ends in READY_FOR_REVIEW
   * (or ERROR) — never commits domain data.
   */
  async stageUpload({ filePath, fileName, storedFileName, fileHash, fileSizeBytes, createdBy }) {
    const publicId = randomUUID();
    const batchId = await withTransaction((connection) =>
      importRepository.createBatch(connection, {
        publicId,
        fileName,
        storedFileName,
        fileHash,
        fileSizeBytes,
        createdBy,
      })
    );

    try {
      await importRepository.updateBatchStatus(batchId, IMPORT_STATUS.PARSING);
      const parsed = await parseWorkbook(filePath);

      await importRepository.updateBatchStatus(batchId, IMPORT_STATUS.VALIDATING);
      const cache = await buildReferenceCache();
      const duplicateDetector = new DuplicateDetector();
      await duplicateDetector.loadExisting();

      let validRows = 0;
      let warningRows = 0;
      let errorRows = 0;

      for (const { rowNo, cells } of parsed.rows) {
        const { normalized, resolutions, errors, needsReview } = await processRow(cells, cache);

        let status;
        let duplicateStatus;
        let mappedMemberId = null;

        if (errors.length > 0) {
          status = IMPORT_ROW_STATUS.ERROR;
          duplicateStatus = IMPORT_ROW_DUPLICATE_STATUS.INVALID;
          errorRows += 1;
        } else {
          const classification = duplicateDetector.classify({
            rowNo,
            email: normalized.member.primaryEmail,
            phone: normalized.member.primaryPhone,
            serviceNumber: normalized.nccProfile.serviceNumber,
            fullNameNormalized: normalized.fullNameNormalized,
            batchId: normalized.nccProfile.batchId,
            trainingSchoolId: normalized.nccProfile.trainingSchoolId,
          });
          duplicateStatus = classification.status;
          mappedMemberId = classification.matchedMemberId;

          if (
            duplicateStatus === IMPORT_ROW_DUPLICATE_STATUS.EXACT_DUPLICATE ||
            duplicateStatus === IMPORT_ROW_DUPLICATE_STATUS.POSSIBLE_DUPLICATE
          ) {
            status = IMPORT_ROW_STATUS.DUPLICATE;
            warningRows += 1;
          } else if (needsReview) {
            status = IMPORT_ROW_STATUS.NEEDS_REVIEW;
            warningRows += 1;
          } else {
            status = IMPORT_ROW_STATUS.VALID;
            validRows += 1;
          }
        }

        const rawData = {};
        for (const [idx, value] of Object.entries(cells)) rawData[idx] = value;

        await withTransaction(async (connection) => {
          const rowId = await importRepository.insertRow(connection, {
            importBatchId: batchId,
            rowNo,
            rawData,
            normalizedData: normalized,
            status,
            duplicateStatus,
            errorMessage: errors.join(' ') || null,
            mappedMemberId,
          });
          await importRepository.insertFieldResolutions(connection, rowId, resolutions);
        });
      }

      await importRepository.updateBatchCounters(batchId, {
        totalRows: parsed.rows.length,
        validRows,
        warningRows,
        errorRows,
      });
      await importRepository.updateBatchStatus(batchId, IMPORT_STATUS.READY_FOR_REVIEW);
    } catch (error) {
      await importRepository.updateBatchStatus(batchId, IMPORT_STATUS.ERROR);
      throw error;
    }

    return toBatchDto(await importRepository.findBatchById(batchId));
  },

  async getBatch(publicId) {
    return toBatchDto(await requireBatch(publicId));
  },

  async listBatches(query) {
    const { rows, total } = await importRepository.listBatches(query);
    return {
      items: rows.map(toBatchDto),
      meta: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.ceil(total / query.pageSize) },
    };
  },

  async getPreview(publicId, query) {
    const batch = await requireBatch(publicId);
    const { rows, total } = await importRepository.listRows(batch.id, query);
    return {
      batch: toBatchDto(batch),
      items: rows.map((r) => ({
        id: r.id,
        rowNo: r.row_no,
        status: r.status,
        duplicateStatus: r.duplicate_status,
        errorMessage: r.error_message,
        mappedMemberId: r.mapped_member_id,
        normalizedData: r.normalized_data,
      })),
      meta: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.ceil(total / query.pageSize) },
    };
  },

  async getErrors(publicId, query) {
    const batch = await requireBatch(publicId);
    const { rows: errorRows } = await importRepository.listRows(batch.id, {
      ...query,
      status: IMPORT_ROW_STATUS.ERROR,
    });
    const { rows: reviewRows, total: reviewTotal } = await importRepository.listNeedsReview(batch.id, query);
    return {
      rowErrors: errorRows.map((r) => ({ rowNo: r.row_no, errorMessage: r.error_message })),
      fieldReviewItems: reviewRows,
      meta: { page: query.page, pageSize: query.pageSize, fieldReviewTotal: reviewTotal },
    };
  },

  async getNeedsReview(publicId, query) {
    const batch = await requireBatch(publicId);
    const { rows, total } = await importRepository.listNeedsReview(batch.id, query);
    return {
      items: rows,
      meta: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.ceil(total / query.pageSize) },
    };
  },

  /**
   * Commits READY_FOR_REVIEW rows into domain tables. Every row is its own transaction
   * (spec section 3): one row's failure rolls back only that row and is recorded, the
   * rest of the batch continues. Duplicate/invalid rows are never auto-committed.
   */
  async commitBatch(publicId) {
    const batch = await requireBatch(publicId);
    if (batch.status !== IMPORT_STATUS.READY_FOR_REVIEW) {
      throw new ConflictError(`Batch must be READY_FOR_REVIEW to commit (current status: ${batch.status}).`);
    }

    await importRepository.updateBatchStatus(batch.id, IMPORT_STATUS.COMMITTING);

    const rows = await importRepository.listRowsForCommit(batch.id);
    let inserted = 0;
    let updated = 0;
    let skipped = 0;
    let duplicate = 0;
    const rowErrors = [];

    for (const row of rows) {
      const committable = row.status === IMPORT_ROW_STATUS.VALID || row.status === IMPORT_ROW_STATUS.NEEDS_REVIEW;
      if (!committable) {
        if (
          row.duplicate_status === IMPORT_ROW_DUPLICATE_STATUS.EXACT_DUPLICATE ||
          row.duplicate_status === IMPORT_ROW_DUPLICATE_STATUS.POSSIBLE_DUPLICATE
        ) {
          duplicate += 1;
        } else {
          skipped += 1;
        }
        continue;
      }

      try {
        await withTransaction(async (connection) => {
          const normalized =
            typeof row.normalized_data === 'string' ? JSON.parse(row.normalized_data) : row.normalized_data;
          const { action, memberId } = await commitRow(connection, normalized, {
            existingMemberId: row.mapped_member_id,
          });
          await importRepository.markRowResult(connection, row.id, {
            status: IMPORT_ROW_STATUS.IMPORTED,
            mappedMemberId: memberId,
          });
          if (action === 'INSERTED') inserted += 1;
          else updated += 1;
        });
      } catch (error) {
        skipped += 1;
        rowErrors.push({ rowNo: row.row_no, message: error.message });
        await pool.query('UPDATE import_rows SET status = ?, error_message = ? WHERE id = ?', [
          IMPORT_ROW_STATUS.ERROR,
          `Commit failed: ${error.message}`,
          row.id,
        ]);
      }
    }

    await importRepository.updateBatchCounters(batch.id, {
      insertedRows: inserted,
      updatedRows: updated,
      skippedRows: skipped,
      duplicateRows: duplicate,
    });
    await importRepository.updateBatchStatus(batch.id, IMPORT_STATUS.COMPLETED, { completedAt: new Date() });

    return {
      batch: toBatchDto(await importRepository.findBatchById(batch.id)),
      inserted,
      updated,
      skipped,
      duplicate,
      rowErrors,
    };
  },

  async cancelBatch(publicId) {
    const batch = await requireBatch(publicId);
    if (batch.status === IMPORT_STATUS.COMPLETED) {
      throw new ConflictError('A completed batch cannot be cancelled.');
    }
    await importRepository.updateBatchStatus(batch.id, IMPORT_STATUS.CANCELLED);
    return toBatchDto(await importRepository.findBatchById(batch.id));
  },
};

export { toBatchDto };
