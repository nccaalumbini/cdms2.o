import { pool } from '../../../config/database.js';
import { cleanText, devanagariToAsciiDigits } from './normalize.js';
import { matchOrderedOptions } from '../config/field-mappings.js';
import {
  FIELD_RESOLUTION_METHOD as METHOD,
  FIELD_RESOLUTION_CONFIDENCE as CONFIDENCE,
} from '../../../config/constants.js';

function unresolved(rawText) {
  return { resolvedId: null, method: METHOD.UNRESOLVED, confidence: CONFIDENCE.UNKNOWN, normalizedValue: rawText };
}

/** Resolves a single-select checkbox/radio value against a fixed in-file catalog. */
export function resolveCatalogSingle(rawText, catalog) {
  const text = cleanText(rawText);
  if (!text) return unresolved(null);

  for (const option of catalog) {
    if (option.phrase === text)
      return { code: option.code, method: METHOD.DIRECT_MATCH, confidence: CONFIDENCE.HIGH, normalizedValue: text };
  }
  for (const option of catalog) {
    if ((option.aliases ?? []).includes(text))
      return { code: option.code, method: METHOD.ALIAS_MATCH, confidence: CONFIDENCE.HIGH, normalizedValue: text };
  }
  const norm = text.toLowerCase().trim();
  for (const option of catalog) {
    if (option.phrase.toLowerCase().trim() === norm) {
      return {
        code: option.code,
        method: METHOD.NORMALIZED_MATCH,
        confidence: CONFIDENCE.MEDIUM,
        normalizedValue: text,
      };
    }
  }
  return { code: null, method: METHOD.INVALID, confidence: CONFIDENCE.UNKNOWN, normalizedValue: text };
}

/** Resolves a multi-select checkbox-group value; never comma-splits blindly (see field-mappings.js). */
export function resolveCatalogMulti(rawText, catalog) {
  const text = cleanText(rawText);
  if (!text) return { codes: [], leftover: null };
  const { matched, leftover } = matchOrderedOptions(text, catalog);
  return { codes: matched, leftover: leftover.length > 0 ? leftover : null };
}

const PAREN_SUFFIX = /\s*\(([^)]*)\)\s*$/;

/** Provinces/districts arrive as "बागमती (Bagmati)" or a bare English district name. */
export async function resolveProvince(rawText) {
  const text = cleanText(rawText);
  if (!text) return unresolved(null);

  const parenMatch = text.match(PAREN_SUFFIX);
  const nePart = cleanText(text.replace(PAREN_SUFFIX, ''));
  const enPart = parenMatch ? cleanText(parenMatch[1]) : null;

  const [rows] = await pool.query('SELECT id, name_ne, name_en FROM provinces WHERE status = ?', ['ACTIVE']);
  for (const row of rows) {
    if (row.name_ne === nePart && (!enPart || row.name_en.toLowerCase() === enPart.toLowerCase())) {
      return { resolvedId: row.id, method: METHOD.DIRECT_MATCH, confidence: CONFIDENCE.HIGH, normalizedValue: text };
    }
  }
  for (const row of rows) {
    if (row.name_ne === nePart || (enPart && row.name_en.toLowerCase() === enPart.toLowerCase())) {
      return { resolvedId: row.id, method: METHOD.ALIAS_MATCH, confidence: CONFIDENCE.MEDIUM, normalizedValue: text };
    }
  }
  return unresolved(text);
}

export async function resolveDistrict(rawText) {
  const text = cleanText(rawText);
  if (!text) return unresolved(null);
  const bare = cleanText(text.replace(PAREN_SUFFIX, '')) ?? text;

  const [exact] = await pool.query('SELECT id FROM districts WHERE name_en = ? AND status = ?', [bare, 'ACTIVE']);
  if (exact[0])
    return { resolvedId: exact[0].id, method: METHOD.DIRECT_MATCH, confidence: CONFIDENCE.HIGH, normalizedValue: bare };

  const [ci] = await pool.query('SELECT id FROM districts WHERE LOWER(name_en) = LOWER(?) AND status = ?', [
    bare,
    'ACTIVE',
  ]);
  if (ci[0])
    return {
      resolvedId: ci[0].id,
      method: METHOD.NORMALIZED_MATCH,
      confidence: CONFIDENCE.MEDIUM,
      normalizedValue: bare,
    };

  const [ne] = await pool.query('SELECT id FROM districts WHERE name_ne = ? AND status = ?', [bare, 'ACTIVE']);
  if (ne[0])
    return { resolvedId: ne[0].id, method: METHOD.ALIAS_MATCH, confidence: CONFIDENCE.MEDIUM, normalizedValue: bare };

  return unresolved(bare);
}

// Respondents often append the local-government type as a suffix to the name
// itself (e.g. "Vyas municipality", "Pokhara Metropolitan city") — stripping
// it recovers an exact match against local_governments.name_en (which is
// stored bare, e.g. "Vyas", "Pokhara") without ever guessing *which* local
// government was meant.
const LG_TYPE_SUFFIX = /\s*(sub[\s-]?metropolitan\s*city|metropolitan\s*city|rural\s*municipality|municipality|mahanagarpalika|upa[\s-]?mahanagarpalika|nagarpalika|gau[nm]?palika)\s*$/i;

function stripLgTypeSuffix(text) {
  const stripped = text.replace(LG_TYPE_SUFFIX, '').trim();
  return stripped.length > 0 ? stripped : text;
}

/**
 * Local government (municipality/rural municipality) resolution, scoped to an
 * already-resolved district_id — local government names repeat across
 * districts (e.g. many districts have a "Municipality" literally named after
 * the district town), so matching without district context would be
 * ambiguous. Falls back to an unscoped national name match only as a
 * LOW-confidence, review-flagged guess when the district itself didn't
 * resolve — never silently accepted.
 */
export async function resolveLocalGovernment(rawText, districtId) {
  const text = cleanText(rawText);
  if (!text) return unresolved(null);
  const bare = cleanText(text.replace(PAREN_SUFFIX, '')) ?? text;
  const candidates = [...new Set([bare, stripLgTypeSuffix(bare)])];

  if (districtId) {
    for (const candidate of candidates) {
      const [exact] = await pool.query(
        'SELECT id FROM local_governments WHERE district_id = ? AND name_en = ? AND status = ?',
        [districtId, candidate, 'ACTIVE']
      );
      if (exact[0]) {
        return { resolvedId: exact[0].id, method: METHOD.DIRECT_MATCH, confidence: CONFIDENCE.HIGH, normalizedValue: candidate };
      }
    }
    for (const candidate of candidates) {
      const [ci] = await pool.query(
        'SELECT id FROM local_governments WHERE district_id = ? AND LOWER(name_en) = LOWER(?) AND status = ?',
        [districtId, candidate, 'ACTIVE']
      );
      if (ci[0]) {
        return { resolvedId: ci[0].id, method: METHOD.NORMALIZED_MATCH, confidence: CONFIDENCE.MEDIUM, normalizedValue: candidate };
      }
    }

    const [ne] = await pool.query('SELECT id FROM local_governments WHERE district_id = ? AND name_ne = ? AND status = ?', [
      districtId,
      bare,
      'ACTIVE',
    ]);
    if (ne[0]) return { resolvedId: ne[0].id, method: METHOD.ALIAS_MATCH, confidence: CONFIDENCE.MEDIUM, normalizedValue: bare };

    return unresolved(bare);
  }

  // No resolved district to scope by — try a national name match, but only
  // ever as a low-confidence suggestion that still needs human review.
  const [national] = await pool.query('SELECT id FROM local_governments WHERE LOWER(name_en) = LOWER(?) AND status = ?', [
    stripLgTypeSuffix(bare),
    'ACTIVE',
  ]);
  if (national.length === 1) {
    return { resolvedId: national[0].id, method: METHOD.FUZZY_SUGGESTION, confidence: CONFIDENCE.LOW, normalizedValue: bare };
  }
  return unresolved(bare);
}

export async function resolveWard(rawText, localGovernmentId) {
  const text = cleanText(devanagariToAsciiDigits(rawText));
  if (!text || !localGovernmentId) return unresolved(text);
  const match = text.match(/(\d{1,2})/);
  if (!match) return unresolved(text);
  const wardNumber = Number(match[1]);

  const [rows] = await pool.query('SELECT id FROM wards WHERE local_government_id = ? AND ward_number = ? AND status = ?', [
    localGovernmentId,
    wardNumber,
    'ACTIVE',
  ]);
  if (rows[0]) return { resolvedId: rows[0].id, method: METHOD.DIRECT_MATCH, confidence: CONFIDENCE.HIGH, normalizedValue: String(wardNumber) };
  return unresolved(String(wardNumber));
}

// Batches: the workbook's free-text "Batch" column is extremely inconsistent (e.g. "51",
// "51th", "५१", "51 batch"). Only a normalized numeric-code exact match against
// ncc_batches is trusted; anything else is left UNRESOLVED rather than guessed, per the
// "never invent an unresolved batch" requirement. batch_raw always preserves the original.
export function normalizeBatchCode(rawText) {
  const text = cleanText(devanagariToAsciiDigits(rawText));
  if (!text) return null;
  const match = text.match(/(\d{1,3})/);
  return match ? match[1] : null;
}

export async function resolveBatch(rawText) {
  const text = cleanText(rawText);
  if (!text) return unresolved(null);
  const normalized = normalizeBatchCode(text);
  if (!normalized) return unresolved(text);

  const [rows] = await pool.query('SELECT id FROM ncc_batches WHERE code = ? AND status = ?', [normalized, 'ACTIVE']);
  if (rows[0])
    return {
      resolvedId: rows[0].id,
      method: METHOD.NORMALIZED_MATCH,
      confidence: CONFIDENCE.MEDIUM,
      normalizedValue: normalized,
    };
  return unresolved(normalized);
}

/**
 * Generic resolver for small open reference tables (ncc_divisions, ncc_ranks,
 * ncc_training_schools) where the raw text often embeds the target name as a substring
 * (e.g. "Lance Corporal-LCPL (प्युठ)" contains both the code "LCPL" and name "Lance
 * Corporal"). Tries exact code/name match first, then substring containment.
 */
export async function resolveByNameOrCodeSubstring(rawText, table) {
  const text = cleanText(rawText);
  if (!text) return unresolved(null);

  const [rows] = await pool.query(`SELECT id, code, name_ne, name_en FROM ${table} WHERE status = ?`, ['ACTIVE']);

  for (const row of rows) {
    if (row.name_en === text || row.name_ne === text || row.code === text) {
      return { resolvedId: row.id, method: METHOD.DIRECT_MATCH, confidence: CONFIDENCE.HIGH, normalizedValue: text };
    }
  }
  const upperText = text.toUpperCase();
  for (const row of rows) {
    if (
      upperText.includes(row.code.toUpperCase()) ||
      text.includes(row.name_en) ||
      (row.name_ne && text.includes(row.name_ne))
    ) {
      return { resolvedId: row.id, method: METHOD.ALIAS_MATCH, confidence: CONFIDENCE.MEDIUM, normalizedValue: text };
    }
  }
  return unresolved(text);
}
