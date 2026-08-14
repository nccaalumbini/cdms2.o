import ExcelJS from 'exceljs';
import { ValidationError } from '../../../shared/errors/AppError.js';
import { SOURCE_SHEET_NAME, EXPECTED_COLUMN_COUNT } from '../config/field-mappings.js';
import { cellToText } from './normalize.js';

// Hard security limits — a crafted workbook cannot force unbounded memory/CPU use.
export const MAX_ROWS = 20000;
export const MAX_COLUMNS = 200;

/**
 * Parses an XLSX file in read-only fashion. The workbook at `filePath` is only ever
 * opened for reading here — ExcelJS's readFile does not write back to the source, and
 * callers must pass the path of an already-validated, server-stored copy, never a path
 * a user could point at an arbitrary filesystem location.
 */
export async function parseWorkbook(filePath) {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.readFile(filePath);
  } catch (error) {
    throw new ValidationError('The uploaded file is not a valid, readable XLSX workbook.', { cause: error.message });
  }

  if (workbook.worksheets.length === 0) {
    throw new ValidationError('The workbook contains no sheets.');
  }

  const sheet = workbook.worksheets.find((ws) => ws.name === SOURCE_SHEET_NAME) ?? workbook.worksheets[0];

  if (sheet.columnCount > MAX_COLUMNS) {
    throw new ValidationError(`Workbook has ${sheet.columnCount} columns, exceeding the maximum of ${MAX_COLUMNS}.`);
  }
  if (sheet.rowCount > MAX_ROWS + 1) {
    throw new ValidationError(`Workbook has ${sheet.rowCount - 1} data rows, exceeding the maximum of ${MAX_ROWS}.`);
  }

  const headerRow = sheet.getRow(1);
  const headers = [];
  for (let c = 1; c <= sheet.columnCount; c += 1) {
    headers.push(cellToText(headerRow.getCell(c).value));
  }

  const rows = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const cells = {};
    for (let c = 1; c <= EXPECTED_COLUMN_COUNT; c += 1) {
      cells[c] = row.getCell(c).value;
    }
    // Skip fully-blank trailing rows (Google Sheets exports often carry a few).
    const hasAnyValue = Object.values(cells).some((v) => v != null && cellToText(v) !== '');
    if (hasAnyValue) rows.push({ rowNo: rowNumber - 1, cells });
  });

  return {
    sheetName: sheet.name,
    availableSheets: workbook.worksheets.map((ws) => ws.name),
    columnCount: sheet.columnCount,
    headers,
    headerCountMatchesExpected: sheet.columnCount === EXPECTED_COLUMN_COUNT,
    rows,
  };
}
