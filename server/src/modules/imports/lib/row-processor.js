import {
  GENDER_CATALOG,
  LIFE_STATUS_CATALOG,
  EDUCATION_LEVEL_CATALOG,
  NCCAA_MEMBERSHIP_STATUS_CATALOG,
  ASSOCIATION_LEVEL_CATALOG,
  LOCAL_GOVERNMENT_TYPE_CATALOG,
  SKILL_CATALOG,
  ACTIVITY_BARRIER_CATALOG,
  ACTIVITY_TYPE_CATALOG,
  CONTACT_METHOD_CATALOG,
  FUTURE_PLAN_CATALOG,
  TRAINING_IMPACT_CATALOG,
  KNOWN_AFFILIATED_ORG_CATALOG,
} from '../config/field-mappings.js';
import {
  cellToText,
  cleanText,
  normalizeEmail,
  normalizePhone,
  extractYearBs,
  normalizeForNameMatch,
} from './normalize.js';
import {
  resolveCatalogSingle,
  resolveCatalogMulti,
  resolveProvince,
  resolveDistrict,
  resolveLocalGovernment,
  resolveWard,
  resolveBatch,
  resolveByNameOrCodeSubstring,
} from './resolvers.js';
import {
  FIELD_RESOLUTION_METHOD as METHOD,
  FIELD_RESOLUTION_CONFIDENCE as CONFIDENCE,
} from '../../../config/constants.js';

function resolution({
  fieldName,
  rawValue,
  normalizedValue = null,
  resolvedTable = null,
  resolvedId = null,
  method,
  confidence,
}) {
  // A genuinely empty source cell has nothing to resolve and nothing to review — only
  // flag needs_review when a real value failed to resolve.
  const hadValue = rawValue != null && String(rawValue).trim() !== '';
  return {
    fieldName,
    rawValue: rawValue == null ? null : String(rawValue),
    normalizedValue,
    resolvedTable,
    resolvedId,
    resolutionMethod: method,
    confidence,
    needsReview: hadValue && (method === METHOD.UNRESOLVED || method === METHOD.INVALID || method === METHOD.AMBIGUOUS),
  };
}

function multiResolutions(fieldName, rawText, catalog, refTable, cache) {
  const resolutions = [];
  const { codes, leftover } = resolveCatalogMulti(rawText, catalog);
  const ids = [];
  for (const code of codes) {
    const id = cache.idForCode(refTable, code);
    ids.push(id);
    resolutions.push(
      resolution({
        fieldName,
        rawValue: rawText,
        normalizedValue: code,
        resolvedTable: refTable,
        resolvedId: id,
        method: id ? METHOD.DIRECT_MATCH : METHOD.UNRESOLVED,
        confidence: id ? CONFIDENCE.HIGH : CONFIDENCE.UNKNOWN,
      })
    );
  }
  if (leftover) {
    resolutions.push(
      resolution({
        fieldName,
        rawValue: rawText,
        normalizedValue: leftover,
        method: METHOD.UNRESOLVED,
        confidence: CONFIDENCE.LOW,
      })
    );
  }
  return { ids: ids.filter((id) => id != null), resolutions, hadLeftover: !!leftover };
}

/**
 * Transforms one raw Excel row into a staged domain-shaped record: normalized field
 * values with reference ids resolved wherever possible, plus one
 * import_row_field_resolutions entry per source field so nothing is silently dropped
 * (spec section 18 — every value is mapped, resolved, raw-preserved, or flagged).
 */
export async function processRow(cells, cache) {
  const text = (i) => cleanText(cellToText(cells[i]));
  const resolutions = [];
  const errors = [];

  const fullName = text(2);
  if (!fullName) errors.push('Full Name (column 2) is required.');

  // Gender
  const genderRaw = text(3);
  const genderRes = resolveCatalogSingle(genderRaw, GENDER_CATALOG);
  const genderId = genderRes.code ? cache.idForCode('genders', genderRes.code) : null;
  resolutions.push(
    resolution({
      fieldName: 'gender',
      rawValue: genderRaw,
      normalizedValue: genderRes.normalizedValue,
      resolvedTable: 'genders',
      resolvedId: genderId,
      method: genderRes.method,
      confidence: genderRes.confidence,
    })
  );

  // Life status / education
  const lifeStatusRaw = text(23);
  const lifeStatusRes = resolveCatalogSingle(lifeStatusRaw, LIFE_STATUS_CATALOG);
  const lifeStatusId = lifeStatusRes.code ? cache.idForCode('life_statuses', lifeStatusRes.code) : null;
  resolutions.push(
    resolution({
      fieldName: 'lifeStatus',
      rawValue: lifeStatusRaw,
      normalizedValue: lifeStatusRes.normalizedValue,
      resolvedTable: 'life_statuses',
      resolvedId: lifeStatusId,
      method: lifeStatusRes.method,
      confidence: lifeStatusRes.confidence,
    })
  );

  const educationRaw = text(24);
  const educationRes = resolveCatalogSingle(educationRaw, EDUCATION_LEVEL_CATALOG);
  const educationLevelId = educationRes.code ? cache.idForCode('education_levels', educationRes.code) : null;
  resolutions.push(
    resolution({
      fieldName: 'educationLevel',
      rawValue: educationRaw,
      normalizedValue: educationRes.normalizedValue,
      resolvedTable: 'education_levels',
      resolvedId: educationLevelId,
      method: educationRes.method,
      confidence: educationRes.confidence,
    })
  );

  // Emails / phone
  const typedEmailRaw = text(15);
  const autoEmailRaw = text(47);
  const phoneRaw = cells[14];
  const primaryPhone = normalizePhone(phoneRaw);
  resolutions.push(
    resolution({
      fieldName: 'contactNumber',
      rawValue: cellToText(phoneRaw),
      normalizedValue: primaryPhone,
      method: primaryPhone ? METHOD.DIRECT_MATCH : METHOD.UNRESOLVED,
      confidence: primaryPhone ? CONFIDENCE.HIGH : CONFIDENCE.UNKNOWN,
    })
  );
  resolutions.push(
    resolution({
      fieldName: 'typedEmail',
      rawValue: typedEmailRaw,
      normalizedValue: normalizeEmail(typedEmailRaw),
      method: typedEmailRaw ? METHOD.DIRECT_MATCH : METHOD.UNRESOLVED,
      confidence: typedEmailRaw ? CONFIDENCE.HIGH : CONFIDENCE.UNKNOWN,
    })
  );
  resolutions.push(
    resolution({
      fieldName: 'autoEmail',
      rawValue: autoEmailRaw,
      normalizedValue: normalizeEmail(autoEmailRaw),
      method: autoEmailRaw ? METHOD.DIRECT_MATCH : METHOD.UNRESOLVED,
      confidence: autoEmailRaw ? CONFIDENCE.HIGH : CONFIDENCE.UNKNOWN,
    })
  );

  // Addresses
  const permanentProvince = await resolveProvince(text(4));
  const permanentDistrict = await resolveDistrict(text(5));
  const temporaryProvince = await resolveProvince(text(51));
  const temporaryDistrict = await resolveDistrict(text(10));
  const permanentLgType = resolveCatalogSingle(text(50), LOCAL_GOVERNMENT_TYPE_CATALOG);
  const temporaryLgType = resolveCatalogSingle(text(52), LOCAL_GOVERNMENT_TYPE_CATALOG);

  resolutions.push(
    resolution({
      fieldName: 'permanentProvince',
      rawValue: text(4),
      resolvedTable: 'provinces',
      ...permanentProvince,
      method: permanentProvince.method,
      confidence: permanentProvince.confidence,
    })
  );
  resolutions.push(
    resolution({
      fieldName: 'permanentDistrict',
      rawValue: text(5),
      resolvedTable: 'districts',
      ...permanentDistrict,
      method: permanentDistrict.method,
      confidence: permanentDistrict.confidence,
    })
  );
  resolutions.push(
    resolution({
      fieldName: 'temporaryProvince',
      rawValue: text(51),
      resolvedTable: 'provinces',
      ...temporaryProvince,
      method: temporaryProvince.method,
      confidence: temporaryProvince.confidence,
    })
  );
  resolutions.push(
    resolution({
      fieldName: 'temporaryDistrict',
      rawValue: text(10),
      resolvedTable: 'districts',
      ...temporaryDistrict,
      method: temporaryDistrict.method,
      confidence: temporaryDistrict.confidence,
    })
  );

  // Local level / ward — resolved against the seeded 753-local-government /
  // 6,743-ward dataset (database/seeds/data/local_governments.csv,
  // wards.csv), scoped to the address's already-resolved district so
  // same-named local levels in different districts are never confused.
  const permanentLocalGov = await resolveLocalGovernment(text(6), permanentDistrict.resolvedId);
  const permanentWard = await resolveWard(text(7), permanentLocalGov.resolvedId);
  const temporaryLocalGov = await resolveLocalGovernment(text(11), temporaryDistrict.resolvedId);
  const temporaryWard = await resolveWard(text(12), temporaryLocalGov.resolvedId);

  resolutions.push(
    resolution({
      fieldName: 'permanentLocalGovernment',
      rawValue: text(6),
      resolvedTable: 'local_governments',
      ...permanentLocalGov,
      method: permanentLocalGov.method,
      confidence: permanentLocalGov.confidence,
    })
  );
  resolutions.push(
    resolution({
      fieldName: 'permanentWard',
      rawValue: text(7),
      resolvedTable: 'wards',
      ...permanentWard,
      method: permanentWard.method,
      confidence: permanentWard.confidence,
    })
  );
  resolutions.push(
    resolution({
      fieldName: 'temporaryLocalGovernment',
      rawValue: text(11),
      resolvedTable: 'local_governments',
      ...temporaryLocalGov,
      method: temporaryLocalGov.method,
      confidence: temporaryLocalGov.confidence,
    })
  );
  resolutions.push(
    resolution({
      fieldName: 'temporaryWard',
      rawValue: text(12),
      resolvedTable: 'wards',
      ...temporaryWard,
      method: temporaryWard.method,
      confidence: temporaryWard.confidence,
    })
  );

  const addresses = {
    PERMANENT: {
      provinceId: permanentProvince.resolvedId,
      districtId: permanentDistrict.resolvedId,
      tole: text(8),
      localGovernmentTypeCode: permanentLgType.code,
      localGovernmentId: permanentLocalGov.resolvedId,
      wardId: permanentWard.resolvedId,
    },
    TEMPORARY: {
      provinceId: temporaryProvince.resolvedId,
      districtId: temporaryDistrict.resolvedId,
      tole: text(13),
      localGovernmentTypeCode: temporaryLgType.code,
      localGovernmentId: temporaryLocalGov.resolvedId,
      wardId: temporaryWard.resolvedId,
    },
  };

  // NCC profile
  const serviceNumber = text(16);
  const batchRawText = text(17);
  const batchRes = await resolveBatch(batchRawText);
  resolutions.push(
    resolution({
      fieldName: 'batch',
      rawValue: batchRawText,
      resolvedTable: 'ncc_batches',
      ...batchRes,
      method: batchRes.method,
      confidence: batchRes.confidence,
    })
  );

  const divisionRaw = text(18);
  const divisionRes = await resolveByNameOrCodeSubstring(divisionRaw, 'ncc_divisions');
  resolutions.push(
    resolution({
      fieldName: 'division',
      rawValue: divisionRaw,
      resolvedTable: 'ncc_divisions',
      ...divisionRes,
      method: divisionRes.method,
      confidence: divisionRes.confidence,
    })
  );

  const trainingYearRaw = text(19);
  const trainingYearBs = extractYearBs(trainingYearRaw);
  resolutions.push(
    resolution({
      fieldName: 'trainingYear',
      rawValue: trainingYearRaw,
      normalizedValue: trainingYearBs,
      method: trainingYearBs ? METHOD.NORMALIZED_MATCH : METHOD.UNRESOLVED,
      confidence: trainingYearBs ? CONFIDENCE.MEDIUM : CONFIDENCE.UNKNOWN,
    })
  );

  const trainingSchoolRaw = text(20);
  const trainingSchoolRes = await resolveByNameOrCodeSubstring(trainingSchoolRaw, 'ncc_training_schools');
  resolutions.push(
    resolution({
      fieldName: 'trainingSchool',
      rawValue: trainingSchoolRaw,
      resolvedTable: 'ncc_training_schools',
      ...trainingSchoolRes,
      method: trainingSchoolRes.method,
      confidence: trainingSchoolRes.confidence,
    })
  );

  const rankRaw = text(22);
  const rankRes = await resolveByNameOrCodeSubstring(rankRaw, 'ncc_ranks');
  resolutions.push(
    resolution({
      fieldName: 'rank',
      rawValue: rankRaw,
      resolvedTable: 'ncc_ranks',
      ...rankRes,
      method: rankRes.method,
      confidence: rankRes.confidence,
    })
  );

  // NCCAA membership / affiliation
  const membershipRaw = text(26);
  const membershipRes = resolveCatalogSingle(membershipRaw, NCCAA_MEMBERSHIP_STATUS_CATALOG);
  resolutions.push(
    resolution({
      fieldName: 'nccaaMembership',
      rawValue: membershipRaw,
      normalizedValue: membershipRes.normalizedValue,
      method: membershipRes.method,
      confidence: membershipRes.confidence,
    })
  );

  const affiliationRaw = text(27);
  const affiliationRes = resolveCatalogSingle(affiliationRaw, ASSOCIATION_LEVEL_CATALOG);
  const associationLevelId = affiliationRes.code ? cache.idForCode('association_levels', affiliationRes.code) : null;
  resolutions.push(
    resolution({
      fieldName: 'affiliationLevel',
      rawValue: affiliationRaw,
      normalizedValue: affiliationRes.normalizedValue,
      resolvedTable: 'association_levels',
      resolvedId: associationLevelId,
      method: affiliationRes.method,
      confidence: affiliationRes.confidence,
    })
  );

  // Organizations (free text + known checklist)
  const otherOrgName = text(30);
  const affiliatedChecklistRaw = text(49);
  const { codes: checklistCodes, leftover: checklistLeftover } = resolveCatalogMulti(
    affiliatedChecklistRaw,
    KNOWN_AFFILIATED_ORG_CATALOG
  );
  const organizations = [];
  for (const code of checklistCodes) {
    if (code === 'OTHER') continue;
    const option = KNOWN_AFFILIATED_ORG_CATALOG.find((o) => o.code === code);
    organizations.push({ nameNe: option.phrase, nameEn: option.nameEn, source: 'CHECKLIST' });
  }
  if (otherOrgName) organizations.push({ nameNe: otherOrgName, nameEn: otherOrgName, source: 'FREE_TEXT' });
  resolutions.push(
    resolution({
      fieldName: 'affiliatedOrganizations',
      rawValue: affiliatedChecklistRaw,
      normalizedValue: checklistCodes.join(',') || null,
      method: checklistCodes.length ? METHOD.DIRECT_MATCH : METHOD.UNRESOLVED,
      confidence: checklistCodes.length ? CONFIDENCE.HIGH : CONFIDENCE.UNKNOWN,
    })
  );
  if (checklistLeftover)
    resolutions.push(
      resolution({
        fieldName: 'affiliatedOrganizations',
        rawValue: checklistLeftover,
        method: METHOD.UNRESOLVED,
        confidence: CONFIDENCE.LOW,
      })
    );
  if (otherOrgName)
    resolutions.push(
      resolution({
        fieldName: 'otherOrganizationName',
        rawValue: otherOrgName,
        normalizedValue: otherOrgName,
        method: METHOD.DIRECT_MATCH,
        confidence: CONFIDENCE.MEDIUM,
      })
    );

  // Skills, activity barriers, activity types, contact preferences, future plans, training impact
  const skillsRaw = text(31);
  const skillsResult = multiResolutions('skills', skillsRaw, SKILL_CATALOG, 'skills', cache);
  resolutions.push(...skillsResult.resolutions);
  const otherSkillFreeText = text(32);
  if (otherSkillFreeText)
    resolutions.push(
      resolution({
        fieldName: 'otherSkillFreeText',
        rawValue: otherSkillFreeText,
        method: METHOD.UNRESOLVED,
        confidence: CONFIDENCE.LOW,
      })
    );

  const barrierRaw = text(35);
  const barrierResult = multiResolutions(
    'activityBarrier',
    barrierRaw,
    ACTIVITY_BARRIER_CATALOG,
    'activity_barrier_reasons',
    cache
  );
  resolutions.push(...barrierResult.resolutions);

  const activityTypesRaw = text(36);
  const activityTypesResult = multiResolutions(
    'activityTypes',
    activityTypesRaw,
    ACTIVITY_TYPE_CATALOG,
    'activity_types',
    cache
  );
  resolutions.push(...activityTypesResult.resolutions);

  const contactPrefRaw = text(44);
  const contactPrefResult = multiResolutions(
    'contactPreference',
    contactPrefRaw,
    CONTACT_METHOD_CATALOG,
    'contact_methods',
    cache
  );
  resolutions.push(...contactPrefResult.resolutions);

  const futurePlansRaw = text(45);
  const futurePlansResult = multiResolutions(
    'futurePlans',
    futurePlansRaw,
    FUTURE_PLAN_CATALOG,
    'future_plan_options',
    cache
  );
  resolutions.push(...futurePlansResult.resolutions);

  const trainingImpactRaw = text(48);
  const trainingImpactResult = multiResolutions(
    'trainingImpact',
    trainingImpactRaw,
    TRAINING_IMPACT_CATALOG,
    'training_impact_options',
    cache
  );
  resolutions.push(...trainingImpactResult.resolutions);

  // Provenance-only / raw-only fields — still get a resolution row so nothing is silently dropped.
  for (const [field, idx] of [
    ['timestamp', 1],
    ['otherOrgMembershipYesNo', 28],
    ['didSocialActivity', 33],
    ['socialActivityChannel', 34],
    ['recentProgramYesNo', 37],
    ['suggestions', 46],
  ]) {
    const raw = text(idx);
    if (raw)
      resolutions.push(
        resolution({ fieldName: field, rawValue: raw, method: METHOD.DIRECT_MATCH, confidence: CONFIDENCE.HIGH })
      );
  }

  const emergencyAvailableRaw = text(43);
  const emergencyAvailable = emergencyAvailableRaw === 'छु';

  const normalized = {
    member: {
      fullName,
      genderId,
      primaryPhone,
      primaryEmail: autoEmailRaw,
      selfReportedEmail: typedEmailRaw,
      lifeStatusId,
      educationLevelId,
    },
    addresses,
    nccProfile: {
      serviceNumber,
      batchId: batchRes.resolvedId,
      batchRaw: batchRawText,
      divisionId: divisionRes.resolvedId,
      trainingYearBs,
      trainingYearRaw,
      trainingSchoolId: trainingSchoolRes.resolvedId,
      passedOutLocation: text(21),
      rankId: rankRes.resolvedId,
    },
    association: {
      membershipStatus: membershipRes.code,
      associationLevelId,
    },
    organizations,
    skillIds: skillsResult.ids,
    activityBarrierIds: barrierResult.ids,
    activityTypeIds: activityTypesResult.ids,
    contactMethodIds: contactPrefResult.ids,
    futurePlanOptionIds: futurePlansResult.ids,
    trainingImpactOptionIds: trainingImpactResult.ids,
    socialActivity: {
      activityDateRaw: text(38),
      location: text(39),
      description: text(40),
      coordinationDetails: text(41),
      effectiveness: text(42),
    },
    emergencyAvailable,
    fullNameNormalized: normalizeForNameMatch(fullName),
  };

  // Drop entries that carry no information: no source value, nothing resolved, nothing
  // to review. Keeping every empty optional field would bury the genuinely unresolved
  // ones in noise.
  const informativeResolutions = resolutions.filter(
    (r) => (r.rawValue != null && r.rawValue !== '') || r.resolvedId != null || r.normalizedValue != null
  );

  const needsReview = informativeResolutions.some((r) => r.needsReview);

  return { normalized, resolutions: informativeResolutions, errors, needsReview };
}
