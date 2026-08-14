// Centralized mapping from the source Excel workbook's 52 columns to this application's
// Cadet/Alumni domain model. This is the ONLY place Excel column numbers or header text
// should appear — parsers, resolvers, and the commit pipeline all read this config rather
// than hard-coding column indexes.
//
// The workbook ("NATIONAL CADET CORPS ALUMNI ASSOCIATION NEPAL (TRACER STUDY-2082).xlsx")
// is an import SOURCE ONLY. It is never written to. Column headers below are documentation
// of provenance, not a domain vocabulary the application adopts — see docs/architecture for
// the "no tracer/survey concepts in the domain model" rule this file exists to uphold.

export const SOURCE_SHEET_NAME = 'Form Responses 1';
export const EXPECTED_COLUMN_COUNT = 52;

// Targets a column maps to. PROVENANCE_ONLY / RAW_ONLY columns still get a row in
// import_row_field_resolutions so nothing is silently dropped (spec section 18).
export const TARGET_KIND = Object.freeze({
  DOMAIN_FIELD: 'DOMAIN_FIELD', // single scalar column on a domain table
  LOOKUP_SINGLE: 'LOOKUP_SINGLE', // resolves to one reference-table id
  LOOKUP_MULTI: 'LOOKUP_MULTI', // checkbox group resolving to N reference-table ids (junction rows)
  ORGANIZATION_LIST: 'ORGANIZATION_LIST', // free text / checklist resolving into organizations + member_organizations
  RAW_ONLY: 'RAW_ONLY', // preserved in import_rows.raw_data / provenance only, no domain column
  EXCLUDED_ARTIFACT: 'EXCLUDED_ARTIFACT', // confirmed empty Google Forms artifact column
});

/**
 * Generic ordered-dictionary matcher for Google Forms checkbox-group columns.
 * Forms always serialize selected checkboxes in form-definition order (not selection
 * order) joined by ", " — so even when an individual option's own label contains
 * commas (e.g. "Acting, Drama, Street Show, Dance, Singing"), a greedy left-to-right
 * match against the catalog in its canonical order reconstructs the true selections
 * without ever guessing based on comma position.
 *
 * @param {string} raw
 * @param {{code:string, phrase:string, aliases?:string[]}[]} catalog - canonical order
 * @returns {{matched:{code:string}[], leftover:string}}
 */
export function matchOrderedOptions(raw, catalog) {
  let remaining = (raw ?? '').trim();
  const matched = [];

  const tryConsume = (phrase) => {
    if (remaining.startsWith(phrase)) {
      matched.push(phrase);
      remaining = remaining.slice(phrase.length);
      remaining = remaining.replace(/^,\s*/, '').trim();
      return true;
    }
    return false;
  };

  let progressed = true;
  while (progressed && remaining.length > 0) {
    progressed = false;
    for (const option of catalog) {
      const phrases = [option.phrase, ...(option.aliases ?? [])];
      if (phrases.some((p) => tryConsume(p))) {
        matched[matched.length - 1] = option.code;
        progressed = true;
        break;
      }
    }
  }

  return { matched, leftover: remaining };
}

// --- Single-select controlled vocabularies -------------------------------------------

export const GENDER_CATALOG = [
  { code: 'MALE', phrase: 'पुरुष (Male)' },
  { code: 'FEMALE', phrase: 'महिला (Female)' },
  { code: 'OTHER', phrase: 'अन्य (Other)' },
];
// "Option 8" is a confirmed invalid/stray value in the source (single occurrence) —
// resolved to NULL + an INVALID field-resolution record, never guessed.

export const LIFE_STATUS_CATALOG = [
  { code: 'STUDYING', phrase: 'अध्ययनरत' },
  { code: 'UNEMPLOYED', phrase: 'बेरोजगार' },
  { code: 'EMPLOYED', phrase: 'रोजगारी' },
  { code: 'SELF_EMPLOYED', phrase: 'स्व-रोजगार' },
  { code: 'FOREIGN_EMPLOYMENT', phrase: 'वैदेशिक रोजगार' },
];

export const EDUCATION_LEVEL_CATALOG = [
  { code: 'SECONDARY', phrase: 'मा.वि. तह', aliases: ['मा.वि.तह'] },
  { code: 'PLUS_TWO', phrase: '+2' },
  { code: 'BACHELOR', phrase: 'स्नातक' },
  { code: 'MASTERS', phrase: 'स्नातकोत्तर' },
  { code: 'PHD', phrase: 'विद्यावारिधि' },
];

export const NCCAA_MEMBERSHIP_STATUS_CATALOG = [
  { code: 'MEMBER', phrase: 'छु' },
  { code: 'NOT_MEMBER', phrase: 'छैन' },
  { code: 'CONSIDERING', phrase: 'हुने सोचमा छु' },
  { code: 'FORMER', phrase: 'पहिला थिए' },
];

export const ASSOCIATION_LEVEL_CATALOG = [
  { code: 'DISTRICT', phrase: 'जिल्ला' },
  { code: 'LOCAL', phrase: 'स्थानीय तह' },
  { code: 'PROVINCE', phrase: 'प्रदेश' },
  { code: 'OTHER_DEPARTMENT_OR_SUBCOMMITTEE', phrase: 'अन्य विभाग वा उपसमिति' },
  { code: 'ADVISOR', phrase: 'सल्लाहकार' },
  { code: 'CENTRAL', phrase: 'केन्द्र' },
  { code: 'KATHMANDU_VALLEY', phrase: 'काठमाण्डौ उपत्यका' },
];

export const LOCAL_GOVERNMENT_TYPE_CATALOG = [
  { code: 'METROPOLITAN', phrase: 'महानगरपालिका (Metropolitan City)' },
  { code: 'SUB_METROPOLITAN', phrase: 'उप-महानगरपालिका (Sub Metropolitan City)' },
  { code: 'MUNICIPALITY', phrase: 'नगरपालिका (Municipality)' },
  { code: 'RURAL_MUNICIPALITY', phrase: 'गाउँपालिका (Rural Municipality)' },
];

// --- Multi-select (checkbox group) catalogs, in confirmed Google Forms order ----------
// Order was reverse-engineered from which multi-select combinations actually occur in
// the live workbook (a form always joins selections in form-definition order).

export const SKILL_CATALOG = [
  { code: 'DISASTER_FIRST_AID', phrase: 'विपद व्यवस्थापन र प्राथमिक उपचार' },
  { code: 'CROWD_TRAFFIC_MGMT', phrase: 'भीड एवं ट्राफिक नियन्त्रण र व्यवस्थापन' },
  { code: 'LEADERSHIP_UNITY', phrase: 'नेतृत्व र एकता' },
  { code: 'IT_PROGRAMMING_WEB', phrase: 'आई.टी., प्रोग्रामिङ, कोडिङ्, वेब डिजाईन' },
  { code: 'PAINTING_SKETCH', phrase: 'पेन्टिङ्ग, स्केच वा ड्रविङ' },
  { code: 'VIDEO_EDITING', phrase: 'भिडियो एडिटिङ्' },
  { code: 'DESIGN_3D', phrase: '3D Design' },
  { code: 'PERFORMING_ARTS', phrase: 'Acting, Drama, Street Show, Dance, Singing' },
  // The sports option's literal Google Forms label includes a trailing "नाम:" (a
  // vestigial "Name:" prompt baked into the checkbox text itself) — matched as-is.
  { code: 'SPORTS_GENERAL', phrase: 'खेलकुद (फुटबल, भलिबल, क्रिकेट, लगायत अन्य), नाम:' },
];

export const ACTIVITY_BARRIER_CATALOG = [
  { code: 'NO_OPPORTUNITY', phrase: 'अवसर नपाएर' },
  { code: 'BUSY_STUDY', phrase: 'पढाईमा व्यस्त भएर' },
  { code: 'LACK_OF_KNOWLEDGE', phrase: 'ज्ञान नभएर' },
  { code: 'FAMILY_NOT_AGREE', phrase: 'घरपरिवार नमानेर' },
  { code: 'OTHER', phrase: 'अन्य' },
];

export const FUTURE_PLAN_CATALOG = [
  { code: 'GOVT_SERVICE', phrase: 'नेपाली सेना, नेपाल प्रहरी, शसत्र प्रहरी वा अन्य सरकारी सेवा' },
  { code: 'DOMESTIC_HIGHER_EDUCATION', phrase: 'नेपालमै उच्च शिक्षा' },
  { code: 'DOMESTIC_EMPLOYMENT', phrase: 'नेपालमै रोजगारी' },
  { code: 'GO_ABROAD', phrase: 'विदेश जान्छु' },
  { code: 'DONT_KNOW', phrase: 'थाहा छैन' },
  { code: 'CONFUSED', phrase: 'के गर्ने अन्योलमा छु' },
];

export const TRAINING_IMPACT_CATALOG = [
  { code: 'DISCIPLINE_LOYALTY', phrase: 'अनुशासन र वफादारितामा वृद्धि' },
  { code: 'TIME_MANAGEMENT', phrase: 'समय व्यवस्थापन' },
  { code: 'PERSONALITY_DEVELOPMENT', phrase: 'व्यक्तित्व विकास' },
  { code: 'LEADERSHIP_INCREASE', phrase: 'नेतृत्व क्षमतामा वृद्धि' },
  { code: 'UNITY_DEVELOPMENT', phrase: 'एकताको भाव विकास' },
  // Source contains an unaccented spelling variant of this option; both map to the
  // same seeded option (see database/seeds/09-activity-future-training-options.js).
  { code: 'POSITIVE_IMPACT', phrase: 'सकरात्मक प्रभाव परेको', aliases: ['सकारात्मक प्रभाव परेको'] },
  { code: 'ALL_OF_THE_ABOVE', phrase: 'माथिका सबै' },
  { code: 'NO_SIGNIFICANT_IMPACT', phrase: 'खासै सकारात्मक प्रभाव नपरेको' },
];

// Existing activity_types table (migration 013) already covers this checkbox group.
export const ACTIVITY_TYPE_CATALOG = [
  { code: 'DISASTER_MANAGEMENT', phrase: 'विपद व्यवस्थापन' },
  { code: 'RESCUE_RELIEF', phrase: 'उद्दार तथा राहत वितरण' },
  { code: 'SOCIAL_SERVICE', phrase: 'सामाजिक सेवा' },
  { code: 'AWARENESS_PROGRAM', phrase: 'जनचेतनामूलक कार्यक्रम' },
  { code: 'VOLUNTEERING', phrase: 'स्वयंसेवक' },
  { code: 'BLOOD_DONATION', phrase: 'रक्तदान कार्यक्रम' },
  { code: 'CLEANLINESS', phrase: 'सरसफाई' },
  { code: 'TRAFFIC_MANAGEMENT', phrase: 'ट्राफिक व्यवस्थापन' },
  { code: 'TREE_PLANTATION', phrase: 'वृक्षारोपन' },
  { code: 'OTHER', phrase: 'अन्य' },
];

// Existing contact_methods table (migration 006).
export const CONTACT_METHOD_CATALOG = [
  { code: 'PHONE', phrase: 'फोन' },
  { code: 'SMS', phrase: 'SMS' },
  { code: 'EMAIL', phrase: 'इमेल' },
];

// Column 49's fixed checklist of known NCCAA-affiliated organizations. "अन्य" (Other)
// is not itself an organization — it signals that column 30's free-text name applies.
export const KNOWN_AFFILIATED_ORG_CATALOG = [
  { code: 'NEPAL_SCOUT', phrase: 'नेपाल स्काउट', nameEn: 'Nepal Scout' },
  { code: 'NEPAL_RED_CROSS', phrase: 'नेपाल रेडक्रस', nameEn: 'Nepal Red Cross' },
  { code: 'BLOOD_DONORS_SOCIETY', phrase: 'ब्लड डोनर्स सोसाइटी', nameEn: 'Blood Donors Society' },
  { code: 'OTHER', phrase: 'अन्य', nameEn: null },
];

// --- 52-column mapping ------------------------------------------------------------------

export const IMPORT_FIELD_MAPPINGS = [
  { index: 1, key: 'timestamp', header: 'Timestamp', target: TARGET_KIND.RAW_ONLY },
  {
    index: 2,
    key: 'fullName',
    header: 'Full Name',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'alumni_members.full_name',
  },
  {
    index: 3,
    key: 'gender',
    header: 'Gender',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'alumni_members.gender_id',
    catalog: GENDER_CATALOG,
    refTable: 'genders',
  },
  {
    index: 4,
    key: 'permanentProvince',
    header: 'Province',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'addresses[PERMANENT].province_id',
    refTable: 'provinces',
  },
  {
    index: 5,
    key: 'permanentDistrict',
    header: 'District',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'addresses[PERMANENT].district_id',
    refTable: 'districts',
  },
  {
    index: 6,
    key: 'permanentLocalLevel',
    header: 'Local Level',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'addresses[PERMANENT].local_government_id',
    refTable: 'local_governments',
  },
  {
    index: 7,
    key: 'permanentWard',
    header: 'Ward',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'addresses[PERMANENT].ward_id',
    refTable: 'wards',
  },
  {
    index: 8,
    key: 'permanentTole',
    header: 'Tole',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'addresses[PERMANENT].tole',
  },
  { index: 9, key: 'artifactProvince2', header: 'प्रदेश (unused)', target: TARGET_KIND.EXCLUDED_ARTIFACT },
  {
    index: 10,
    key: 'temporaryDistrict',
    header: 'District 2',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'addresses[TEMPORARY].district_id',
    refTable: 'districts',
  },
  {
    index: 11,
    key: 'temporaryLocalLevel',
    header: 'Local Level 2',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'addresses[TEMPORARY].local_government_id',
    refTable: 'local_governments',
  },
  {
    index: 12,
    key: 'temporaryWard',
    header: 'Ward 2',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'addresses[TEMPORARY].ward_id',
    refTable: 'wards',
  },
  {
    index: 13,
    key: 'temporaryTole',
    header: 'Tole 2',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'addresses[TEMPORARY].tole',
  },
  {
    index: 14,
    key: 'contactNumber',
    header: 'Contact Number',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'alumni_members.primary_phone',
    alwaysString: true,
  },
  {
    index: 15,
    key: 'typedEmail',
    header: 'E-Mail (typed)',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'alumni_members.self_reported_email',
  },
  {
    index: 16,
    key: 'serviceNumber',
    header: 'SN NO',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'ncc_profiles.service_number',
  },
  {
    index: 17,
    key: 'batch',
    header: 'Batch',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'ncc_profiles.batch_id',
    rawDomain: 'ncc_profiles.batch_raw',
    refTable: 'ncc_batches',
  },
  {
    index: 18,
    key: 'division',
    header: 'Division',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'ncc_profiles.division_id',
    refTable: 'ncc_divisions',
  },
  {
    index: 19,
    key: 'trainingYear',
    header: 'NCC Training Year (B.S.)',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'ncc_profiles.training_year_bs',
    rawDomain: 'ncc_profiles.training_year_raw',
  },
  {
    index: 20,
    key: 'trainingSchool',
    header: 'Passed Out Training School',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'ncc_profiles.training_school_id',
    refTable: 'ncc_training_schools',
  },
  {
    index: 21,
    key: 'passedOutLocation',
    header: 'Passed Out Location (if not from school)',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'ncc_profiles.passed_out_location',
  },
  {
    index: 22,
    key: 'nccRank',
    header: 'NCC Rank',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'ncc_profiles.rank_id',
    refTable: 'ncc_ranks',
  },
  {
    index: 23,
    key: 'currentStatus',
    header: 'Current Status',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'alumni_members.life_status_id',
    catalog: LIFE_STATUS_CATALOG,
    refTable: 'life_statuses',
  },
  {
    index: 24,
    key: 'education',
    header: 'Education',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'alumni_members.education_level_id',
    catalog: EDUCATION_LEVEL_CATALOG,
    refTable: 'education_levels',
  },
  { index: 25, key: 'artifactColumn24', header: 'Column 24 (unused)', target: TARGET_KIND.EXCLUDED_ARTIFACT },
  {
    index: 26,
    key: 'nccaaMembership',
    header: 'NCCAA Membership',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'alumni_association_memberships.membership_status',
    catalog: NCCAA_MEMBERSHIP_STATUS_CATALOG,
  },
  {
    index: 27,
    key: 'affiliationLevel',
    header: 'Affiliation Level',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'alumni_association_memberships.association_level_id',
    catalog: ASSOCIATION_LEVEL_CATALOG,
    refTable: 'association_levels',
  },
  { index: 28, key: 'otherOrgMembershipYesNo', header: 'Affiliated with another org?', target: TARGET_KIND.RAW_ONLY },
  { index: 29, key: 'artifactColumn28', header: 'Column 28 (unused)', target: TARGET_KIND.EXCLUDED_ARTIFACT },
  { index: 30, key: 'otherOrganizationName', header: 'Name the organization', target: TARGET_KIND.ORGANIZATION_LIST },
  {
    index: 31,
    key: 'skills',
    header: 'Skills',
    target: TARGET_KIND.LOOKUP_MULTI,
    domain: 'member_skills',
    catalog: SKILL_CATALOG,
    refTable: 'skills',
  },
  { index: 32, key: 'otherSkillFreeText', header: 'Other skill (free text)', target: TARGET_KIND.RAW_ONLY },
  { index: 33, key: 'didSocialActivity', header: 'Conducted social activities?', target: TARGET_KIND.RAW_ONLY },
  { index: 34, key: 'socialActivityChannel', header: 'Through which organization', target: TARGET_KIND.RAW_ONLY },
  {
    index: 35,
    key: 'activityBarrier',
    header: 'Why not (barriers)',
    target: TARGET_KIND.LOOKUP_MULTI,
    domain: 'member_activity_barriers',
    catalog: ACTIVITY_BARRIER_CATALOG,
    refTable: 'activity_barrier_reasons',
  },
  {
    index: 36,
    key: 'activityTypes',
    header: 'Type of social activity',
    target: TARGET_KIND.LOOKUP_MULTI,
    domain: 'member_activity_types',
    catalog: ACTIVITY_TYPE_CATALOG,
    refTable: 'activity_types',
  },
  { index: 37, key: 'recentProgramYesNo', header: 'Recently ran a program?', target: TARGET_KIND.RAW_ONLY },
  {
    index: 38,
    key: 'recentProgramDate',
    header: 'Program date (B.S.)',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'social_activities.activity_date_raw',
  },
  {
    index: 39,
    key: 'recentProgramLocation',
    header: 'Program location',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'social_activities.location',
  },
  {
    index: 40,
    key: 'recentProgramDetails',
    header: 'Program details',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'social_activities.description',
  },
  {
    index: 41,
    key: 'coordination',
    header: 'Coordination (person/org/agency)',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'social_activities.coordination_details',
  },
  {
    index: 42,
    key: 'programEffectiveness',
    header: 'Program effectiveness',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'social_activities.effectiveness',
  },
  {
    index: 43,
    key: 'emergencyAvailable',
    header: 'Available for emergency service?',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'emergency_profiles.is_available',
  },
  {
    index: 44,
    key: 'contactPreference',
    header: 'Preferred contact method',
    target: TARGET_KIND.LOOKUP_MULTI,
    domain: 'member_contact_preferences',
    catalog: CONTACT_METHOD_CATALOG,
    refTable: 'contact_methods',
  },
  {
    index: 45,
    key: 'futurePlans',
    header: 'Future plans',
    target: TARGET_KIND.LOOKUP_MULTI,
    domain: 'member_future_plans',
    catalog: FUTURE_PLAN_CATALOG,
    refTable: 'future_plan_options',
  },
  { index: 46, key: 'suggestions', header: 'Suggestions', target: TARGET_KIND.RAW_ONLY },
  {
    index: 47,
    key: 'autoEmail',
    header: 'Email Address (auto-captured)',
    target: TARGET_KIND.DOMAIN_FIELD,
    domain: 'alumni_members.primary_email',
  },
  {
    index: 48,
    key: 'trainingImpact',
    header: 'NCC training impact on life',
    target: TARGET_KIND.LOOKUP_MULTI,
    domain: 'member_training_impacts',
    catalog: TRAINING_IMPACT_CATALOG,
    refTable: 'training_impact_options',
  },
  {
    index: 49,
    key: 'affiliatedOrgChecklist',
    header: 'Which organizations',
    target: TARGET_KIND.ORGANIZATION_LIST,
    catalog: KNOWN_AFFILIATED_ORG_CATALOG,
  },
  {
    index: 50,
    key: 'permanentLgType',
    header: 'Type Of Local Level',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'addresses[PERMANENT].local_government_type',
    catalog: LOCAL_GOVERNMENT_TYPE_CATALOG,
  },
  {
    index: 51,
    key: 'temporaryProvince',
    header: 'Province 2',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'addresses[TEMPORARY].province_id',
    refTable: 'provinces',
  },
  {
    index: 52,
    key: 'temporaryLgType',
    header: 'Type Of Local Level 2',
    target: TARGET_KIND.LOOKUP_SINGLE,
    domain: 'addresses[TEMPORARY].local_government_type',
    catalog: LOCAL_GOVERNMENT_TYPE_CATALOG,
  },
];

export function getMappingByIndex(index) {
  return IMPORT_FIELD_MAPPINGS.find((m) => m.index === index);
}
