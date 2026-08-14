import { ReferenceCache } from './reference-cache.js';

const CODE_TABLES = [
  'genders',
  'life_statuses',
  'education_levels',
  'association_levels',
  'skills',
  'activity_barrier_reasons',
  'activity_types',
  'contact_methods',
  'future_plan_options',
  'training_impact_options',
];

export async function buildReferenceCache() {
  const cache = new ReferenceCache();
  await Promise.all(CODE_TABLES.map((table) => cache.loadTable(table)));
  return cache;
}
