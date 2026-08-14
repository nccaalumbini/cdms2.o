import { pool } from '../../../config/database.js';

// Loads a reference table's (id, code) pairs once per import run and serves lookups
// from memory, so resolving 2,000+ rows against ~15 small controlled-vocabulary tables
// doesn't issue thousands of round trips.
export class ReferenceCache {
  constructor() {
    this.byTable = new Map();
  }

  async loadTable(table, { codeColumn = 'code' } = {}) {
    if (this.byTable.has(table)) return this.byTable.get(table);
    const [rows] = await pool.query(`SELECT id, ${codeColumn} AS code FROM ${table}`);
    const map = new Map(rows.map((r) => [r.code, r.id]));
    this.byTable.set(table, map);
    return map;
  }

  idForCode(table, code) {
    const map = this.byTable.get(table);
    if (!map || code == null) return null;
    return map.get(code) ?? null;
  }
}
