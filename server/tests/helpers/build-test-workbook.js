import ExcelJS from 'exceljs';

const HEADERS_52 = Array.from({ length: 52 }, (_, i) => `Column ${i + 1}`);

const BLANK_ROW = Array(52).fill(null);

/** Builds a minimal 52-column workbook (as a Buffer) with the given data rows, matching
 * the real source workbook's sheet name and column count so the parser's validation
 * passes. `rows` is an array of column-index (1-based) -> value overrides. */
export async function buildTestWorkbook(rows) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Form Responses 1');
  ws.addRow(HEADERS_52);
  for (const overrides of rows) {
    const row = [...BLANK_ROW];
    for (const [idx, value] of Object.entries(overrides)) {
      row[Number(idx) - 1] = value;
    }
    ws.addRow(row);
  }
  return wb.xlsx.writeBuffer();
}

export function baseRow(overrides = {}) {
  return {
    2: 'Sample Cadet',
    3: 'पुरुष (Male)',
    4: 'बागमती (Bagmati)',
    5: 'Lalitpur',
    8: 'Jawalakhel',
    14: 9841000000,
    15: 'typed@example.com',
    16: '10001',
    17: '51',
    18: 'जुनियर (Junior)',
    19: 2082,
    22: 'Cadet',
    23: 'स्व-रोजगार',
    24: 'स्नातकोत्तर',
    26: 'छु',
    27: 'केन्द्र',
    31: 'विपद व्यवस्थापन र प्राथमिक उपचार, नेतृत्व र एकता',
    35: 'अवसर नपाएर, पढाईमा व्यस्त भएर',
    43: 'छु',
    44: 'फोन, SMS, इमेल',
    45: 'नेपालमै रोजगारी',
    46: 'Keep improving.',
    47: 'auto@example.com',
    48: 'माथिका सबै',
    ...overrides,
  };
}
