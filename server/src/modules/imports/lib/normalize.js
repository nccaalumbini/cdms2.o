const DEVANAGARI_DIGITS = '०१२३४५६७८९';

export function devanagariToAsciiDigits(value) {
  if (value == null) return value;
  return String(value).replace(/[०-९]/g, (ch) => String(DEVANAGARI_DIGITS.indexOf(ch)));
}

export function cleanText(value) {
  if (value == null) return null;
  const text = String(value).replace(/\s+/g, ' ').trim();
  return text.length === 0 ? null : text;
}

// Excel cell values can be strings, numbers, Date objects, or rich-text objects
// depending on how the source cell was formatted. Always coerce to a plain string
// before any downstream text matching.
export function cellToText(cellValue) {
  if (cellValue == null) return null;
  if (typeof cellValue === 'object') {
    if (cellValue instanceof Date) return cellValue.toISOString();
    if ('text' in cellValue) return String(cellValue.text);
    if ('richText' in cellValue) return cellValue.richText.map((r) => r.text).join('');
    if ('result' in cellValue) return String(cellValue.result); // formula cell — evaluated result only, never the formula
  }
  return String(cellValue);
}

export function normalizeEmail(value) {
  const text = cleanText(value);
  return text ? text.toLowerCase() : null;
}

// Phone numbers must always be treated as strings — Excel may store a numeric-looking
// phone as a JS number, which would silently drop a leading zero if coerced naively.
export function normalizePhone(value) {
  const text = cellToText(value);
  if (text == null) return null;
  const digits = devanagariToAsciiDigits(text).replace(/[^\d]/g, '');
  return digits.length === 0 ? null : digits;
}

export function extractYearBs(rawValue) {
  const text = cleanText(devanagariToAsciiDigits(cellToText(rawValue)));
  if (!text) return null;
  const match = text.match(/(\d{4})/);
  if (!match) return null;
  const year = Number(match[1]);
  if (year < 2000 || year > 2100) return null;
  return year;
}

export function normalizeForNameMatch(value) {
  const text = cleanText(value);
  return text
    ? text
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim()
    : null;
}
