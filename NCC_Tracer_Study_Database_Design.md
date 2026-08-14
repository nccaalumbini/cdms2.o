# NCC Alumni Association Nepal — Tracer Study Information System
## Database Architecture & Schema Design

Status: Design-only deliverable. No application code, APIs, UI, or data migration included.
Source studied: `NCC_Tracer_Study_2082_DISTRICT_CLEANED.xlsx` (2,064 respondents, 52 source columns, 2 identical worksheets — only `Form Responses 1` is a valid migration source).
Administrative geography verified against MoFAGA-aligned public data (Constitution of Nepal 2015 structure): **7 provinces, 77 districts, 753 local levels (6 Metropolitan City + 11 Sub-Metropolitan City + 276 Municipality + 460 Rural Municipality), ~6,743 wards**. Ward count is the most volatile figure (wards can be redrawn within a local level without a national restructuring) — reconfirm against the live MoFAGA portal immediately before seeding production data.

---

## A. Database Architecture

**Target engine:** PostgreSQL 15+ (recommended). Rationale: native `UUID`, `JSONB` for staging/raw payloads, partial unique indexes (needed for "one *current* address per type" and similar rules), robust `CHECK` constraints, and composite foreign keys — all used structurally below, not cosmetically. MySQL 8 is workable as a fallback but loses partial unique indexes (would need trigger-based enforcement instead) and native UUID types.

**Layered structure:**

1. **Reference/Master layer** — geography (Province→District→LocalGovernment→Ward), and every controlled vocabulary (gender, rank, batch, division, skills, organizations, activity types, etc.). Nothing free-text that has a finite, reusable value set.
2. **Person layer** — `alumni_members` as the single durable identity per human being, independent of any one survey.
3. **Survey layer** — `tracer_studies` (the *2082* study is one row, *2085*/*2090* future studies are more rows) and `tracer_responses` (one submission by one person to one study).
4. **Relationship/fact layer** — addresses, NCC profile, association membership, organization affiliations, skills, social activities, emergency readiness, contact preference — each modeled as its own entity or junction table, linked to the person and, where the fact is survey-specific, to the response.
5. **Import/staging layer** — isolates the messiness of a Google-Forms-via-Excel source from the production tables, with a permanent audit trail of what was changed and why (this is a direct continuation of the manual district-cleaning work already performed).

The guiding split throughout: **"is this true about the person in general, or only true as of this one survey submission?"** Rank, batch, division, and training school don't change between tracer studies — they live on a person-scoped `ncc_profiles` table. Current employment status, future plans, and suggestions are answers to *this* survey — they live on `tracer_responses`. This distinction is what allows Tracer Study 2085 to be added later without duplicating a single person or losing 2082's answers.

---

## B. Entity List

| Entity | Purpose | Master/Transaction | Key Relationships |
|---|---|---|---|
| `provinces` | Nepal's 7 provinces | Master | 1→N `districts` |
| `districts` | Nepal's 77 districts | Master | N→1 `provinces`; 1→N `local_governments` |
| `local_government_types` | Metro/Sub-Metro/Municipality/Rural Municipality | Master | 1→N `local_governments` |
| `local_governments` | Nepal's 753 local levels | Master | N→1 `districts`, N→1 `local_government_types`; 1→N `wards` |
| `wards` | ~6,743 wards | Master | N→1 `local_governments` |
| `genders` | Gender lookup | Master | 1→N `alumni_members` |
| `alumni_members` | The person (durable identity) | Transaction (core) | 1→N `participant_addresses`, 1→1 `ncc_profiles`, 1→N `tracer_responses`, 1→N memberships/skills/activities |
| `participant_addresses` | Permanent + Temporary address | Transaction | N→1 `alumni_members`, N→1 geography tables |
| `ncc_profiles` | NCC background (1:1 per person) | Transaction | 1→1 `alumni_members`; N→1 batch/division/school/rank |
| `ncc_batches` | Batch master | Master | 1→N `ncc_profiles` |
| `ncc_divisions` | Junior/Senior | Master | 1→N `ncc_profiles` |
| `ncc_training_schools` | The 4 known schools + Other | Master | 1→N `ncc_profiles` |
| `ncc_ranks` | Cadet…SUO | Master | 1→N `ncc_profiles` |
| `education_levels` | +2/Bachelor/Masters/PhD/Secondary | Master | 1→N `tracer_responses` |
| `current_life_statuses` | Studying/Employed/Unemployed/Self-employed/Foreign employment | Master | 1→N `tracer_responses` |
| `tracer_studies` | One row per survey wave (2082, 2085…) | Master | 1→N `tracer_responses` |
| `tracer_responses` | One submission by one person | Transaction | N→1 `alumni_members`, N→1 `tracer_studies` |
| `future_plan_options` | Future-plan lookup | Master | M:N via `tracer_response_future_plans` |
| `tracer_response_future_plans` | Junction | Transaction | N→1 `tracer_responses`, N→1 `future_plan_options` |
| `training_impact_options` | NCC-impact lookup | Master | M:N via `tracer_response_training_impacts` |
| `tracer_response_training_impacts` | Junction | Transaction | N→1 `tracer_responses`, N→1 `training_impact_options` |
| `association_levels` | Center/District/Local/Province/Advisor/… | Master | 1→N `alumni_association_memberships` |
| `alumni_association_memberships` | NCCAA Nepal membership | Transaction | N→1 `alumni_members`, N→1 `association_levels` |
| `organization_types` | Category of organization | Master | 1→N `organizations` |
| `organizations` | Scout, Red Cross, NCCAA itself, others | Master | M:N via `member_organizations` |
| `member_organizations` | Junction (affiliations) | Transaction | N→1 `alumni_members`, N→1 `organizations` |
| `skill_categories` | Loose grouping (Sports, Arts, Disaster Mgmt, IT…) | Master | 1→N `skills` |
| `skills` | Controlled skill list | Master | M:N via `member_skills` |
| `member_skills` | Junction | Transaction | N→1 `alumni_members`, N→1 `skills` |
| `social_activity_types` | Cleanliness, disaster mgmt, blood donation… | Master | M:N via `member_social_activity_types` |
| `member_social_activity_types` | Junction (general classification) | Transaction | N→1 `alumni_members`, N→1 `social_activity_types` |
| `activity_barrier_reasons` | Why respondent isn't active | Master | M:N via `member_activity_barriers` |
| `member_activity_barriers` | Junction | Transaction | N→1 `alumni_members`, N→1 `activity_barrier_reasons` |
| `social_activities` | The single "most recent program" record | Transaction | N→1 `alumni_members`, N→1 `tracer_responses` (nullable), N→1 `organizations` (nullable) |
| `contact_methods` | Phone/SMS/Email | Master | M:N via `member_contact_preferences` |
| `member_contact_preferences` | Junction | Transaction | N→1 `alumni_members`, N→1 `contact_methods` |
| `member_emergency_profiles` | Current disaster-readiness registry | Transaction (1:1, operational) | 1→1 `alumni_members` |
| `data_import_batches` | One row per import run | Master/log | 1→N `raw_tracer_import_rows` |
| `raw_tracer_import_rows` | Staging copy of every source row | Transaction (staging) | N→1 `data_import_batches` |
| `data_correction_log` | Generic "what changed and why" audit trail | Transaction (log) | polymorphic (entity_table + entity_id) |

**41 tables total** (5 geography, 2 person/identity-adjacent, 2 survey, 32 reference+fact / staging+audit). Every table was justified by an actual pattern in the data or an explicit requirement (§11–§36) — nothing here is a reflexive "might as well" table. Notably absent, and deliberately so: `skill_proficiency_levels` (source data has no proficiency signal — see §L), a full temporal-versioning system on `provinces`/`districts` (they haven't changed since 2015 and don't need it — see §33 discussion), and per-table audit-log clones (one generic `data_correction_log` covers it — see §36).

---

## C. Complete Schema

Type shorthand: `BIGINT`/`INT`/`SMALLINT` per PostgreSQL semantics, `TIMESTAMPTZ` for all datetimes, `UUID` via `gen_random_uuid()`.

### C.1 Geography

**`provinces`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | SMALLINT | PK | No | — | Stable surrogate key, 1–7 |
| code | VARCHAR(20) | — | No | Yes | e.g. `KOSHI`, `LUMBINI` |
| name_ne | VARCHAR(100) | — | No | Yes | Nepali name |
| name_en | VARCHAR(100) | — | No | Yes | English name |
| short_name | VARCHAR(30) | — | Yes | No | Optional |
| display_name | VARCHAR(150) | — | No | No | `name_ne (name_en)`, e.g. `लुम्बिनी (Lumbini)` |
| status | VARCHAR(10) | — | No | No | `ACTIVE`/`INACTIVE`, default `ACTIVE` |
| created_at / updated_at | TIMESTAMPTZ | — | No | No | |

**`districts`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | SMALLINT | PK | No | — | 1–77 |
| province_id | SMALLINT | FK→provinces.id | No | No | |
| code | VARCHAR(20) | — | No | Yes | |
| name_ne | VARCHAR(100) | — | No | Yes (global) | Nepal has no duplicate district names |
| name_en | VARCHAR(100) | — | No | Yes (global) | |
| display_name | VARCHAR(150) | — | No | No | |
| status | VARCHAR(10) | — | No | No | |
| created_at / updated_at | TIMESTAMPTZ | — | No | No | |

Constraint: `UNIQUE(id, province_id)` — enables the composite-FK integrity trick used by `local_governments` and `participant_addresses` (see §H, §32).

**`local_government_types`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | SMALLINT | PK | No | — | 4 rows |
| code | VARCHAR(30) | — | No | Yes | `METROPOLITAN`, `SUB_METROPOLITAN`, `MUNICIPALITY`, `RURAL_MUNICIPALITY` |
| name_ne | VARCHAR(60) | — | No | No | महानगरपालिका / उपमहानगरपालिका / नगरपालिका / गाउँपालिका |
| name_en | VARCHAR(60) | — | No | No | |
| category | VARCHAR(10) | — | No | No | `URBAN` (first 3) or `RURAL` (Rural Municipality) — powers urban-vs-rural analytics directly |
| description | TEXT | — | Yes | No | |

**`local_governments`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | INT | PK | No | — | ~753 active + deprecated history |
| district_id | SMALLINT | FK→districts.id | No | No | |
| local_government_type_id | SMALLINT | FK→local_government_types.id | No | No | |
| code | VARCHAR(30) | — | Yes | Yes | Official MoFAGA code where available |
| name_ne | VARCHAR(150) | — | No | No | |
| name_en | VARCHAR(150) | — | No | No | |
| short_name | VARCHAR(50) | — | Yes | No | |
| display_name | VARCHAR(200) | — | No | No | |
| status | VARCHAR(10) | — | No | No | `ACTIVE`/`DEPRECATED` |
| valid_from | DATE | — | Yes | No | For newly formed/renamed local levels |
| valid_to | DATE | — | Yes | No | Null while active |
| replaced_by_local_government_id | INT | FK→local_governments.id (self) | Yes | No | Tracks merges/splits/renames |
| created_at / updated_at | TIMESTAMPTZ | — | No | No | |

Constraints: `UNIQUE(district_id, name_en)`; `UNIQUE(id, district_id)` (enables the next composite-FK level).

**`wards`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | INT | PK | No | — | ~6,743 |
| local_government_id | INT | FK→local_governments.id | No | No | |
| ward_number | SMALLINT | — | No | No | CHECK `ward_number > 0` |
| name_ne | VARCHAR(100) | — | Yes | No | Most wards are number-only |
| name_en | VARCHAR(100) | — | Yes | No | |
| status | VARCHAR(10) | — | No | No | |
| created_at / updated_at | TIMESTAMPTZ | — | No | No | |

Constraint: `UNIQUE(local_government_id, ward_number)`.

### C.2 Person / Identity

**`genders`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | SMALLINT | PK | No | — | |
| code | VARCHAR(10) | — | No | Yes | `MALE`/`FEMALE`/`OTHER` |
| name_ne | VARCHAR(30) | — | No | No | पुरुष / महिला / अन्य |
| name_en | VARCHAR(30) | — | No | No | |
| status | VARCHAR(10) | — | No | No | |

Note: the source data's stray `"Option 8"` value (1 respondent, an un-edited Google Forms default label) is **not** a 4th gender — it migrates to `gender_id = NULL` with a `data_correction_log` entry, not a new lookup row.

**`alumni_members`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | BIGINT | PK | No | — | Internal key, never exposed externally |
| public_id | UUID | — | No | Yes | External-facing identifier (future API/UI use) |
| full_name_en | VARCHAR(200) | — | No | No | As captured; source is overwhelmingly Roman-script |
| full_name_ne | VARCHAR(200) | — | Yes | No | Populated only where reliably available |
| gender_id | SMALLINT | FK→genders.id | Yes | No | |
| date_of_birth | DATE | — | Yes | No | Not present in current source; reserved for future collection |
| primary_contact_number | VARCHAR(20) | — | Yes | No | From "Contact Number" |
| alternate_contact_number | VARCHAR(20) | — | Yes | No | Reserved; not in current source |
| primary_email | VARCHAR(255) | — | Yes | No | From Google-auto-captured "Email Address" — see §28 |
| self_reported_email | VARCHAR(255) | — | Yes | No | From typed "E-Mail" — see §28 |
| ncc_service_number | VARCHAR(30) | — | Yes | **No** | From "SN NO" — deliberately unconstrained, see §29 |
| status | VARCHAR(15) | — | No | No | `ACTIVE`/`INACTIVE`/`DECEASED`/`MERGED_DUPLICATE` |
| created_at / updated_at | TIMESTAMPTZ | — | No | No | |
| created_by / updated_by | VARCHAR(100) | — | Yes | No | Reserved for future auth integration |
| deleted_at | TIMESTAMPTZ | — | Yes | No | Soft delete only |

Index: partial unique on `primary_email` `WHERE primary_email IS NOT NULL` — since it's Google-account-sourced it's the strongest natural dedup signal, but it must stay nullable (not everyone's row has one pre-migration cleanup) so a full `UNIQUE NOT NULL` isn't safe yet.

**`ncc_profiles`** (1:1 with `alumni_members`)
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | BIGINT | PK | No | — | |
| alumni_member_id | BIGINT | FK→alumni_members.id | No | **Yes** | Enforces 1:1 |
| ncc_batch_id | INT | FK→ncc_batches.id | Yes | No | |
| ncc_division_id | SMALLINT | FK→ncc_divisions.id | Yes | No | |
| training_year_bs | SMALLINT | — | Yes | No | Normalized 4-digit BS year, CHECK between 2000–2100 |
| training_year_raw | VARCHAR(150) | — | Yes | No | Original text preserved (dates, ranges, Devanagari numerals were observed) |
| ncc_training_school_id | SMALLINT | FK→ncc_training_schools.id | Yes | No | |
| passed_out_location | VARCHAR(255) | — | Yes | No | Used when no formal school (source field was ~48% populated, exactly matching non-school cases) |
| ncc_rank_id | SMALLINT | FK→ncc_ranks.id | Yes | No | |
| created_at / updated_at | TIMESTAMPTZ | — | No | No | |

**`ncc_batches`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | INT | PK | No | — | |
| code | VARCHAR(20) | — | No | Yes | e.g. `B44` |
| name | VARCHAR(50) | — | No | No | e.g. "44th Batch" |
| batch_number | SMALLINT | — | Yes | No | Extracted numeric form, when determinable |
| ncc_division_id | SMALLINT | FK→ncc_divisions.id | Yes | No | Nullable — source data doesn't clarify if batch numbering is division-specific; confirm with NCCAA before enforcing |
| description | TEXT | — | Yes | No | |
| status | VARCHAR(10) | — | No | No | |

**`ncc_divisions`** — `id, code(JUNIOR/SENIOR), name_ne, name_en, status`
**`ncc_ranks`** — `id, code, name_ne, name_en, rank_order SMALLINT, status` (rank_order supports "hierarchy" sorting: Cadet→LCPL→CPL→SGT→QMS→PJUO→CJUO→SUO)
**`ncc_training_schools`** — `id, name_ne, name_en, code, district_id FK(nullable), local_government_id FK(nullable), address VARCHAR(255), status`. Seed rows: the 4 observed schools (Mid/Hattikhor, Western/Kohalpur, Mid-Eastern/Bardibas, Eastern/Morang) plus one `OTHER` row for when `ncc_profiles.passed_out_location` is used instead.

**`education_levels`** — `id, code, name_ne, name_en, level_order SMALLINT, status`. Seeded from the 5 actual values observed (+2, Bachelor, Master's, PhD, Secondary) — see §20/§L for why this is a lookup, not a boolean.

**`current_life_statuses`** — `id, code(STUDYING/EMPLOYED/UNEMPLOYED/SELF_EMPLOYED/FOREIGN_EMPLOYMENT), name_ne, name_en, status`.

### C.3 Survey Layer

**`tracer_studies`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | SMALLINT | PK | No | — | |
| code | VARCHAR(20) | — | No | Yes | e.g. `TS-2082` |
| title | VARCHAR(200) | — | No | No | |
| year_bs | SMALLINT | — | No | No | |
| description | TEXT | — | Yes | No | |
| status | VARCHAR(10) | — | No | No | `DRAFT`/`ACTIVE`/`CLOSED` |
| opened_at / closed_at | TIMESTAMPTZ | — | Yes | No | |
| created_at / updated_at | TIMESTAMPTZ | — | No | No | |

**`tracer_responses`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | BIGINT | PK | No | — | |
| public_id | UUID | — | No | Yes | |
| tracer_study_id | SMALLINT | FK→tracer_studies.id | No | No | |
| alumni_member_id | BIGINT | FK→alumni_members.id | No | No | |
| submitted_at | TIMESTAMPTZ | — | No | No | From "Timestamp" |
| current_life_status_id | SMALLINT | FK→current_life_statuses.id | Yes | No | |
| education_level_id | SMALLINT | FK→education_levels.id | Yes | No | Only meaningful when status = STUDYING |
| has_other_org_affiliation | BOOLEAN | — | Yes | No | Survey-moment snapshot |
| did_social_activity | BOOLEAN | — | Yes | No | |
| is_emergency_ready | BOOLEAN | — | Yes | No | Survey-moment snapshot (see §25 for the operational-table split) |
| association_interest_status | VARCHAR(12) | — | Yes | No | `MEMBER`/`NOT_MEMBER`/`CONSIDERING`/`FORMER` — raw survey answer, kept here even when it doesn't create a membership row (needed for "how many said no" tracer-study reporting) |
| suggestions | TEXT | — | Yes | No | |
| source_row_number | INT | — | Yes | No | Original Excel row, for traceability back to `raw_tracer_import_rows` |
| created_at / updated_at | TIMESTAMPTZ | — | No | No | |

Constraint: `UNIQUE(tracer_study_id, alumni_member_id)` — going forward, prevents a second submission from being silently duplicated (the 16 accidental double-submissions found in 2082 were a pre-database data-quality issue; this constraint is exactly what would have caught them at the source).

**`future_plan_options`** / **`training_impact_options`** — identical shape: `id, code, name_ne, name_en, status`.
**`tracer_response_future_plans`** — `id, tracer_response_id FK, future_plan_option_id FK`, `UNIQUE(tracer_response_id, future_plan_option_id)`.
**`tracer_response_training_impacts`** — same shape against `training_impact_options`.

### C.4 Address

**`participant_addresses`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | BIGINT | PK | No | — | |
| alumni_member_id | BIGINT | FK→alumni_members.id | No | No | |
| address_type | VARCHAR(10) | — | No | No | CHECK `IN ('PERMANENT','TEMPORARY')` |
| province_id | SMALLINT | FK→provinces.id | Yes | No | Nullable — ~55 respondents left the whole block blank |
| district_id | SMALLINT | FK(composite)→districts(id, province_id) | Yes | No | See §32 |
| local_government_id | INT | FK(composite)→local_governments(id, district_id) | Yes | No | See §32 |
| ward_id | INT | FK(composite)→wards(id, local_government_id) | Yes | No | See §32 |
| tole | VARCHAR(200) | — | Yes | No | Free text, preserved as-is (not a controlled national entity) |
| is_current | BOOLEAN | — | No | No | Default `TRUE` |
| source_tracer_response_id | BIGINT | FK→tracer_responses.id | Yes | No | Provenance |
| created_at / updated_at | TIMESTAMPTZ | — | No | No | |

Constraint: partial unique index `UNIQUE(alumni_member_id, address_type) WHERE is_current` — exactly one current Permanent and one current Temporary address per person, while still allowing historical rows to accumulate over multiple tracer studies.

### C.5 Association & Organizations

**`association_levels`** — `id, code(CENTER/DISTRICT/LOCAL/PROVINCE/ADVISOR/OTHER_DEPT/KATHMANDU_VALLEY), name_ne, name_en, status`.

**`alumni_association_memberships`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | BIGINT | PK | No | — | |
| alumni_member_id | BIGINT | FK→alumni_members.id | No | No | |
| association_level_id | SMALLINT | FK→association_levels.id | Yes | No | |
| membership_status | VARCHAR(12) | — | No | No | CHECK `IN ('ACTIVE','FORMER','CONSIDERING')` — note: `NOT_MEMBER` respondents get **no row at all**, see §21/§L |
| is_current | BOOLEAN | — | No | No | |
| joined_date | DATE | — | Yes | No | Not in current source; reserved |
| remarks | TEXT | — | Yes | No | |
| source_tracer_response_id | BIGINT | FK→tracer_responses.id | Yes | No | |
| created_at / updated_at | TIMESTAMPTZ | — | No | No | |

**`organization_types`** — `id, code, name_ne, name_en, status`.
**`organizations`** — `id, name_ne, name_en, organization_type_id FK(nullable), status, created_at, updated_at`. Seeded with observed named orgs (Nepal Scout, Nepal Red Cross, Blood Donors Society, NCC Alumni Association Nepal itself) plus open growth for free-text "other" org names captured during migration.
**`member_organizations`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | BIGINT | PK | No | — | |
| alumni_member_id | BIGINT | FK→alumni_members.id | No | No | |
| organization_id | BIGINT | FK→organizations.id | No | No | |
| role | VARCHAR(100) | — | Yes | No | Not in current source; reserved |
| joined_date | DATE | — | Yes | No | Reserved |
| status | VARCHAR(10) | — | No | No | `ACTIVE`/`INACTIVE` |
| remarks | TEXT | — | Yes | No | |
| source_tracer_response_id | BIGINT | FK→tracer_responses.id | Yes | No | |
| created_at / updated_at | TIMESTAMPTZ | — | No | No | |

Constraint: `UNIQUE(alumni_member_id, organization_id)`.

### C.6 Skills

**`skill_categories`** — `id, code, name_ne, name_en, status`.
**`skills`** — `id, code, name_ne, name_en, skill_category_id FK(nullable), description, status`. Seeded one row per **Google-Forms checkbox option as originally defined** (some option labels contain internal commas, e.g. "Sports (Football, Volleyball, Cricket, etc.)" — this is a single option/skill, not three; flagged explicitly for the migration step).
**`member_skills`** — `id, alumni_member_id FK, skill_id FK, remarks TEXT(nullable), source_tracer_response_id FK(nullable), created_at`. `UNIQUE(alumni_member_id, skill_id)`. **No `proficiency_level_id`** — see §L for why this was deliberately excluded rather than invented.

### C.7 Social Activities

**`social_activity_types`** — `id, code, name_ne, name_en, status`. Seeded from the ~9 observed categories (Social Service, Cleanliness, Disaster Management, Rescue & Relief, Tree Plantation, Awareness Programs, Volunteering, Traffic Management, Blood Donation) plus `OTHER`.
**`member_social_activity_types`** — `id, alumni_member_id FK, social_activity_type_id FK, source_tracer_response_id FK(nullable), created_at`. `UNIQUE(alumni_member_id, social_activity_type_id, source_tracer_response_id)`.
**`activity_barrier_reasons`** — `id, code, name_ne, name_en, status`.
**`member_activity_barriers`** — `id, alumni_member_id FK, activity_barrier_reason_id FK, source_tracer_response_id FK(nullable), created_at`.
**`social_activities`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | BIGINT | PK | No | — | |
| alumni_member_id | BIGINT | FK→alumni_members.id | No | No | |
| tracer_response_id | BIGINT | FK→tracer_responses.id | Yes | No | Provenance; nullable so future non-survey activity logging is possible |
| organization_id | BIGINT | FK→organizations.id | Yes | No | Who coordinated it (NCCAA / other org / unspecified) |
| title | VARCHAR(255) | — | Yes | No | |
| activity_date | DATE | — | Yes | No | Normalized |
| activity_date_raw | VARCHAR(150) | — | Yes | No | Original text preserved — source dates were highly inconsistent |
| location | VARCHAR(255) | — | Yes | No | |
| description | TEXT | — | Yes | No | |
| coordination_details | TEXT | — | Yes | No | |
| effectiveness_notes | TEXT | — | Yes | No | |
| created_at / updated_at | TIMESTAMPTZ | — | No | No | |

### C.8 Contact Preference & Emergency Readiness

**`contact_methods`** — `id, code(PHONE/SMS/EMAIL), name_ne, name_en, status`.
**`member_contact_preferences`** — `id, alumni_member_id FK, contact_method_id FK, source_tracer_response_id FK(nullable), created_at`. `UNIQUE(alumni_member_id, contact_method_id)`.
**`member_emergency_profiles`**
| Column | Type | PK/FK | Null? | Unique? | Description |
|---|---|---|---|---|---|
| id | BIGINT | PK | No | — | |
| alumni_member_id | BIGINT | FK→alumni_members.id | No | **Yes** | 1:1 — this is a *current operational* registry, not a history table (history lives on `tracer_responses.is_emergency_ready`) |
| is_available | BOOLEAN | — | No | No | |
| notes | TEXT | — | Yes | No | |
| last_confirmed_tracer_response_id | BIGINT | FK→tracer_responses.id | Yes | No | |
| updated_at | TIMESTAMPTZ | — | No | No | |

### C.9 Import / Staging / Audit

**`data_import_batches`** — `id, source_filename VARCHAR(255), imported_by VARCHAR(100), imported_at TIMESTAMPTZ, row_count INT, status VARCHAR(20), notes TEXT`.
**`raw_tracer_import_rows`** — `id BIGINT PK, import_batch_id FK, source_row_number INT, raw_json JSONB, mapped_alumni_member_id BIGINT FK(nullable), mapped_tracer_response_id BIGINT FK(nullable), processing_status VARCHAR(20) CHECK(PENDING/MAPPED/ERROR/SKIPPED), processing_notes TEXT, created_at TIMESTAMPTZ`.
**`data_correction_log`** — `id BIGINT PK, entity_table VARCHAR(100), entity_id BIGINT, column_name VARCHAR(100), old_value TEXT, new_value TEXT, reason TEXT, corrected_by VARCHAR(100), corrected_at TIMESTAMPTZ`. Generic/polymorphic by design — this is the direct successor to the "District Cleaning Log" already produced by hand for the district-sanitization pass.

---

## D. Relationships

**1:N (the large majority):** `provinces→districts`, `districts→local_governments`, `local_governments→wards`, `alumni_members→participant_addresses`, `alumni_members→tracer_responses`, `tracer_studies→tracer_responses`, `alumni_members→alumni_association_memberships`, `alumni_members→social_activities`, and every `*_options`/`*_types`/master table → its fact/junction table.

**1:1:** `alumni_members↔ncc_profiles` (every person has at most one NCC background record), `alumni_members↔member_emergency_profiles` (one current readiness state).

**N:M (always via an explicit junction table, never a comma-list or JSON array):**
- `alumni_members ↔ organizations` via `member_organizations`
- `alumni_members ↔ skills` via `member_skills`
- `alumni_members ↔ social_activity_types` via `member_social_activity_types`
- `alumni_members ↔ activity_barrier_reasons` via `member_activity_barriers`
- `alumni_members ↔ contact_methods` via `member_contact_preferences`
- `tracer_responses ↔ future_plan_options` via `tracer_response_future_plans`
- `tracer_responses ↔ training_impact_options` via `tracer_response_training_impacts`

---

## E. ERD

**Geography hierarchy:**

```mermaid
erDiagram
    PROVINCES ||--o{ DISTRICTS : "has"
    DISTRICTS ||--o{ LOCAL_GOVERNMENTS : "has"
    LOCAL_GOVERNMENT_TYPES ||--o{ LOCAL_GOVERNMENTS : "classifies"
    LOCAL_GOVERNMENTS ||--o{ WARDS : "has"

    PROVINCES {
        smallint id PK
        varchar code UK
        varchar name_ne
        varchar name_en
    }
    DISTRICTS {
        smallint id PK
        smallint province_id FK
        varchar name_en
    }
    LOCAL_GOVERNMENT_TYPES {
        smallint id PK
        varchar code UK
        varchar category
    }
    LOCAL_GOVERNMENTS {
        int id PK
        smallint district_id FK
        smallint local_government_type_id FK
        varchar name_en
    }
    WARDS {
        int id PK
        int local_government_id FK
        smallint ward_number
    }
```

**Core person / survey / address model:**

```mermaid
erDiagram
    ALUMNI_MEMBERS ||--o{ PARTICIPANT_ADDRESSES : "has"
    ALUMNI_MEMBERS ||--|| NCC_PROFILES : "has"
    ALUMNI_MEMBERS ||--o{ TRACER_RESPONSES : "submits"
    TRACER_STUDIES ||--o{ TRACER_RESPONSES : "collects"
    ALUMNI_MEMBERS ||--o{ ALUMNI_ASSOCIATION_MEMBERSHIPS : "holds"
    ALUMNI_MEMBERS ||--o{ MEMBER_ORGANIZATIONS : "affiliated with"
    ORGANIZATIONS ||--o{ MEMBER_ORGANIZATIONS : "has members"
    ALUMNI_MEMBERS ||--o{ MEMBER_SKILLS : "has"
    SKILLS ||--o{ MEMBER_SKILLS : "held by"
    ALUMNI_MEMBERS ||--o{ SOCIAL_ACTIVITIES : "reports"
    TRACER_RESPONSES ||--o{ SOCIAL_ACTIVITIES : "sourced from"
    ALUMNI_MEMBERS ||--|| MEMBER_EMERGENCY_PROFILES : "has"
    PROVINCES ||--o{ PARTICIPANT_ADDRESSES : "located in"
    DISTRICTS ||--o{ PARTICIPANT_ADDRESSES : "located in"
    LOCAL_GOVERNMENTS ||--o{ PARTICIPANT_ADDRESSES : "located in"
    WARDS ||--o{ PARTICIPANT_ADDRESSES : "located in"

    ALUMNI_MEMBERS {
        bigint id PK
        uuid public_id UK
        varchar full_name_en
        varchar primary_email
        varchar ncc_service_number
    }
    PARTICIPANT_ADDRESSES {
        bigint id PK
        bigint alumni_member_id FK
        varchar address_type
        smallint province_id FK
        smallint district_id FK
        int local_government_id FK
        int ward_id FK
        varchar tole
        boolean is_current
    }
    NCC_PROFILES {
        bigint id PK
        bigint alumni_member_id FK "UNIQUE"
        int ncc_batch_id FK
        smallint ncc_division_id FK
        smallint ncc_rank_id FK
    }
    TRACER_STUDIES {
        smallint id PK
        varchar code UK
        smallint year_bs
    }
    TRACER_RESPONSES {
        bigint id PK
        smallint tracer_study_id FK
        bigint alumni_member_id FK
        timestamptz submitted_at
    }
    ALUMNI_ASSOCIATION_MEMBERSHIPS {
        bigint id PK
        bigint alumni_member_id FK
        smallint association_level_id FK
        varchar membership_status
    }
    ORGANIZATIONS {
        bigint id PK
        varchar name_en
    }
    MEMBER_ORGANIZATIONS {
        bigint id PK
        bigint alumni_member_id FK
        bigint organization_id FK
    }
    SKILLS {
        int id PK
        varchar name_en
    }
    MEMBER_SKILLS {
        bigint id PK
        bigint alumni_member_id FK
        int skill_id FK
    }
    SOCIAL_ACTIVITIES {
        bigint id PK
        bigint alumni_member_id FK
        bigint tracer_response_id FK
        date activity_date
    }
    MEMBER_EMERGENCY_PROFILES {
        bigint id PK
        bigint alumni_member_id FK "UNIQUE"
        boolean is_available
    }
```

---

## F. Index Strategy

| Area | Indexes | Purpose |
|---|---|---|
| Geography | `districts(province_id)`, `local_governments(district_id)`, `local_governments(local_government_type_id)`, `wards(local_government_id)` | Fast drill-down aggregation (Province→District→LG→Ward roll-ups) |
| Alumni | `alumni_members(primary_email)` partial unique, `alumni_members(primary_contact_number)`, `alumni_members(ncc_service_number)` (non-unique — see §29), `alumni_members(status)` | Dedup lookups, contact search, active-member filtering |
| Addresses | `participant_addresses(alumni_member_id, address_type)`, `participant_addresses(province_id)`, `participant_addresses(district_id)`, `participant_addresses(local_government_id)`, composite `(local_government_id, address_type) WHERE is_current` | Every "alumni by district/LG/urban-vs-rural" chart in §38 is a single indexed join |
| Tracer responses | `tracer_responses(tracer_study_id)`, `tracer_responses(alumni_member_id)`, unique `(tracer_study_id, alumni_member_id)`, `tracer_responses(current_life_status_id)` | Study-scoped reporting, dedup enforcement |
| Memberships/orgs | `alumni_association_memberships(alumni_member_id)`, `(association_level_id)`, `member_organizations(organization_id)` | Membership distribution queries |
| Skills/activities | `member_skills(skill_id)`, `member_social_activity_types(social_activity_type_id)`, `social_activities(alumni_member_id)`, `social_activities(activity_date)` | "Alumni by skill" / "activity participation over time" charts |
| Staging | `raw_tracer_import_rows(import_batch_id)`, `(processing_status)` | Fast re-run/repair of failed migration rows |

All FK columns get a supporting B-tree index by default (PostgreSQL doesn't auto-index FKs — this must be explicit in the DDL).

---

## G. Constraints

- **Primary keys:** every table, surrogate integer or `BIGINT` (see §30 for the id/UUID split).
- **Foreign keys:** as listed in every schema table above; geography FKs use the **composite-FK pattern** (§H/§32) rather than plain single-column FKs, specifically to make impossible province/district/local-government/ward combinations *unrepresentable*, not just discouraged.
- **Unique constraints:** `provinces.code/name_ne/name_en`, `districts.code` (+global name uniqueness), `local_governments.code`, `(district_id, name_en)`, `wards(local_government_id, ward_number)`, `alumni_members.public_id`, partial-unique `alumni_members.primary_email`, `ncc_profiles.alumni_member_id`, `tracer_responses(tracer_study_id, alumni_member_id)`, `participant_addresses(alumni_member_id, address_type) WHERE is_current`, `member_organizations(alumni_member_id, organization_id)`, `member_skills(alumni_member_id, skill_id)`, `member_emergency_profiles.alumni_member_id`.
- **Explicitly NOT unique:** `alumni_members.ncc_service_number` — see §29.
- **Check constraints:** `address_type IN ('PERMANENT','TEMPORARY')`; `membership_status IN ('ACTIVE','FORMER','CONSIDERING')`; `ward_number > 0`; `training_year_bs BETWEEN 2000 AND 2100`; `local_government_types.category IN ('URBAN','RURAL')`; status enums on every master table (`ACTIVE`/`INACTIVE` at minimum).
- **Nullability:** deliberately permissive on every field sourced from a low-completion survey column (e.g. `passed_out_location`, all of `participant_addresses`' geography columns, `date_of_birth`) — forcing `NOT NULL` where the source data is legitimately absent would either block migration or force fabricated placeholder values, both worse than a nullable column with a documented reason (§9 of the original cleaning brief: never invent "Unknown"/"N/A" values).

---

## H. Geographic Master Data

`Province → District → LocalGovernment → Ward` is enforced two ways simultaneously:

1. **Simple FK** at each level (`districts.province_id→provinces.id`, etc.) — guarantees every district points at *some* real province.
2. **Composite FK** for anything that references more than one level at once — this is what stops the "District belonging to A selectable under B" problem named in §32:
   - `districts` gets `UNIQUE(id, province_id)`.
   - `local_governments.district_id` isn't just `FK→districts.id`; the pair `(local_government_id.district_id, local_government_id.province_id_of_caller)` is validated via `FK (district_id) REFERENCES districts(id)` **plus** `local_governments` itself exposes `UNIQUE(id, district_id)` for the next level down.
   - `participant_addresses` then declares `FOREIGN KEY (district_id, province_id) REFERENCES districts(id, province_id)`, `FOREIGN KEY (local_government_id, district_id) REFERENCES local_governments(id, district_id)`, and `FOREIGN KEY (ward_id, local_government_id) REFERENCES wards(id, local_government_id)`.

   With this in place, the database *physically rejects* an insert/update where, say, `district_id` = Palpa but `province_id` = Koshi — no application code, trigger, or frontend validation can be bypassed to create that row. This is a stronger guarantee than the "frontend cascading dropdown" pattern the source Google Form relied on (and which evidently still let ~140+ contradictory rows through, as the earlier data-quality audit found).

3. **Change management:** `local_governments` and `wards` carry `valid_from`/`valid_to`/`status`/`replaced_by_local_government_id` because local-level boundaries *do* get redrawn (mergers, renames, occasional new wards) — `provinces` and `districts` get only a `status` flag, deliberately without the full temporal machinery, because they have been unchanged since the 2015 constitutional restructuring and adding versioning there would be speculative complexity with no observed need (see §33/§L).

---

## I. Permanent vs Temporary Address — Recommendation

**Option B (a separate `participant_addresses` table with an `address_type` discriminator) is the recommended design**, not Option A (parallel `permanent_*`/`temporary_*` columns on the member table).

Reasons:
- **Extensibility without schema change.** If NCCAA ever wants a third address concept (e.g. "current workplace address" or "mailing address"), Option A requires adding five more columns and touching every query that lists addresses; Option B requires adding one lookup value.
- **History.** Option B's `is_current` flag lets a person's address change over multiple tracer studies (2082 → 2085 → 2090) while keeping the old ones queryable, with `source_tracer_response_id` showing exactly which submission last confirmed it. Option A can only ever hold the latest value — every prior address is silently overwritten.
- **Query uniformity.** "How many alumni currently live in District X" is one filtered query against one table in Option B (`WHERE district_id = X AND is_current`), regardless of address type. In Option A, every such query needs a `UNION` or duplicated `WHERE permanent_district_id = X OR temporary_district_id = X` branch.
- **Analytics fit.** §38 explicitly wants "Permanent vs Temporary residence" comparisons — Option B expresses that natively as `GROUP BY address_type`; Option A would need to `UNPIVOT` first.
- **Cost, honestly stated:** Option B needs one join instead of zero for simple lookups, and the partial-unique-index rule (`one current row per member per type`) is slightly more machinery than "just two sets of columns." That cost is worth paying once (in schema design) rather than every time a new address concept or a historical query is needed later.

---

## J. Person vs Tracer Response — What Belongs Where

**On `alumni_members` / `ncc_profiles` (true about the person, independent of any survey):**
Full name, gender, contact number(s), email(s), NCC service number, NCC batch, division, rank, training year, training school, passed-out location. These don't change because a new tracer study runs — a person's NCC rank from their training era doesn't reset in 2085.

**On `tracer_responses` and its satellite fact tables (true only as of *this* submission):**
Current life status (employed/studying/unemployed/…), education level (only relevant while studying), future plans, suggestions/feedback, NCC-training-impact selections, "did you do social activity in the last year," "are you currently emergency-ready" (survey-moment answer), association-interest answer, and the specific "most recent program" (`social_activities`, linked via `tracer_response_id`) reported *in that survey*.

**Deliberately dual-homed, by design, not oversight:**
- **Emergency readiness** exists in both places on purpose: `tracer_responses.is_emergency_ready` is the historical truth ("what did they say in 2082"), while `member_emergency_profiles` is a living operational registry NCCAA can query *today* for disaster-response coordination — it gets upserted every time a newer tracer response arrives, but isn't itself survey-scoped.
- **Association membership**: the raw "yes/no/considering/former" survey answer lives on `tracer_responses.association_interest_status` (needed to report "X% of 2082 respondents said no"), while an actual `alumni_association_memberships` row is only created for the `MEMBER`/`CONSIDERING`/`FORMER` cases — "not a member" doesn't need a permanent membership row to be true.
- **Contact preference**: modeled as a standing member-level preference (`member_contact_preferences`), refreshed on each response, because "how should we contact you" is operationally more useful as NCCAA's current best-known preference than as a frozen 2082 answer.

---

## K. Data Migration Mapping

Source: `Form Responses 1` only (the second sheet is a confirmed 100% duplicate — must not be imported twice). All 52 original columns accounted for; the 3 structurally empty columns (`प्रदेश`/orphan, `Column 24`, `Column 28`) carry no data and are not migrated.

| Excel Column | Target Table | Target Column | Transformation |
|---|---|---|---|
| A Timestamp | `tracer_responses` | `submitted_at` | Direct copy |
| B Full Name | `alumni_members` | `full_name_en` | Trim; used as a dedup-matching input alongside email/phone |
| C Gender | `alumni_members` | `gender_id` | Lookup via `genders`; stray `"Option 8"` → `NULL` + `data_correction_log` entry |
| D Province (Permanent) | `participant_addresses` (PERMANENT) | `province_id` | Lookup via `provinces` |
| E District (Permanent, cleaned) | `participant_addresses` (PERMANENT) | `district_id` | Lookup via `districts` using the already-sanitized canonical values |
| F Local Level (Permanent) | `participant_addresses` (PERMANENT) | `local_government_id` | Lookup via `local_governments` — **requires a sanitization pass equivalent to the district cleanup already done; not yet performed** |
| G Ward (Permanent) | `participant_addresses` (PERMANENT) | `ward_id` | Normalize numeral formats (Devanagari digits, zero-padding) then lookup via `wards` |
| H Tole (Permanent) | `participant_addresses` (PERMANENT) | `tole` | Direct copy, trimmed |
| I (empty, "प्रदेश") | — | — | Not migrated (orphan column, 100% blank) |
| J District (Temporary, cleaned) | `participant_addresses` (TEMPORARY) | `district_id` | As E |
| K Local Level (Temporary) | `participant_addresses` (TEMPORARY) | `local_government_id` | As F |
| L Ward (Temporary) | `participant_addresses` (TEMPORARY) | `ward_id` | As G |
| M Tole (Temporary) | `participant_addresses` (TEMPORARY) | `tole` | As H |
| N Contact Number | `alumni_members` | `primary_contact_number` | Normalize format (strip dashes/spaces/country-code variants); validate 10-digit Nepali mobile pattern where possible, else preserve raw |
| O E-Mail (typed) | `alumni_members` | `self_reported_email` | Trim, lowercase; flag non-email-shaped values rather than discard |
| P SN NO | `alumni_members` | `ncc_service_number` | Direct copy; no uniqueness enforced (§29) |
| Q Batch | `ncc_profiles` | `ncc_batch_id` | Normalize ("49th"/"49batch"/"49 th" → batch 49) then lookup/create via `ncc_batches` |
| R Division | `ncc_profiles` | `ncc_division_id` | Lookup via `ncc_divisions` |
| S NCC Training Year | `ncc_profiles` | `training_year_bs` + `training_year_raw` | Extract 4-digit BS year where unambiguous into the normalized column; always preserve original text |
| T Passed Out Training School | `ncc_profiles` | `ncc_training_school_id` | Lookup via `ncc_training_schools` (4 known values) |
| U Passed Out Location | `ncc_profiles` | `passed_out_location` | Direct copy |
| V NCC Rank | `ncc_profiles` | `ncc_rank_id` | Lookup via `ncc_ranks` |
| W Current Status | `tracer_responses` | `current_life_status_id` | Lookup via `current_life_statuses` |
| X Studying Level | `tracer_responses` | `education_level_id` | Lookup via `education_levels`; migrate even where W≠"studying" (contradictory rows exist in source — preserve as-is, don't silently drop) |
| Y (empty, "Column 24") | — | — | Not migrated |
| Z NCC Alumni Association affiliation | `tracer_responses` + `alumni_association_memberships` | `association_interest_status` (always) / new membership row (conditionally) | Always store the raw answer on the response; additionally create/update a membership row when answer ∈ {Member, Considering, Former} |
| AA Affiliated level | `alumni_association_memberships` | `association_level_id` | Lookup via `association_levels` |
| AB Other org affiliation Y/N | `tracer_responses` | `has_other_org_affiliation` | Boolean cast |
| AC (empty, "Column 28") | — | — | Not migrated |
| AD Org name (free text) | `organizations` + `member_organizations` | `organizations.name_en` (create-if-missing) / new junction row | |
| AE Skills | `member_skills` | rows via `skills` lookup | Split multi-select **respecting original Google-Forms option boundaries** (some options contain internal commas) — a straight comma-split will fragment single options; must use the known option-text list, not naive splitting |
| AF Other skill (free text) | `member_skills.remarks` or new `skills` row | | Org decision needed: auto-create a `skills` row per distinct free text, or keep as unstructured remarks — flagged for manual review before migration |
| AG Did social activity Y/N | `tracer_responses` | `did_social_activity` | Boolean cast |
| AH Activity channel | `member_organizations` / `social_activities.organization_id` | | Indicates NCCAA vs other org vs both |
| AI Reason not active | `member_activity_barriers` | rows via `activity_barrier_reasons` | Same multi-select-splitting caution as AE |
| AJ Activity types | `member_social_activity_types` | rows via `social_activity_types` | Same caution |
| AK Recent program Y/N | `social_activities` | row existence | If Yes, create one `social_activities` row per response |
| AL Program date | `social_activities` | `activity_date` + `activity_date_raw` | Best-effort BS/AD date parse; always preserve raw |
| AM Program location | `social_activities` | `location` | Direct copy |
| AN Program description | `social_activities` | `description` | Direct copy |
| AO Coordination | `social_activities` | `coordination_details` | Direct copy |
| AP Effectiveness | `social_activities` | `effectiveness_notes` | Direct copy |
| AQ Emergency readiness | `tracer_responses.is_emergency_ready` + `member_emergency_profiles` | | Boolean cast on response; upsert operational registry |
| AR Preferred contact method | `member_contact_preferences` | rows via `contact_methods` | Multi-select of 3 fixed options |
| AS Future plans | `tracer_response_future_plans` | rows via `future_plan_options` | Multi-select |
| AT Suggestions | `tracer_responses` | `suggestions` | Direct copy |
| AU Email Address (Google auto) | `alumni_members` | `primary_email` | Primary identity/dedup signal — see §28 |
| AV NCC Life Impact | `tracer_response_training_impacts` | rows via `training_impact_options` | Multi-select |
| AW Other org membership list | `member_organizations` | rows via `organizations` | Named orgs (Scout, Red Cross, Blood Donors Society, etc.) |
| AX Type of Local Level (Permanent) | *(not migrated as data)* | — | Used only to **validate** the `local_government_id` lookup during migration (must match `local_governments.local_government_type_id`); redundant once the FK is set |
| AY Province (Temporary) | `participant_addresses` (TEMPORARY) | `province_id` | As D |
| AZ Type of Local Level (Temporary) | *(not migrated as data)* | — | Validation only, as AX |

---

## L. Normalization Decisions

**Normalized (3NF or better):** every controlled-vocabulary field became a lookup table + FK — gender, rank, division, batch, training school, education level, current status, association level, organization, skill, activity type, contact method, future-plan option, training-impact option. This directly satisfies §2's core mandate and eliminates the exact fragmentation problem already proven in the district field (420 raw spellings of ~75 real districts).

**Multi-select survey questions → junction tables, never comma-lists or JSON:** skills, activity types, activity barriers, contact preference, future plans, training impact. Each was confirmed from actual data to be a genuine multi-select over a small, enumerable option set — not free text pretending to be structured.

**Deliberately left as free text (normalization stops here):** `tole` (not a controlled national entity — Nepal has no canonical tole registry), `passed_out_location`, `suggestions`, `social_activities.description/coordination_details/effectiveness_notes`, `training_year_raw`, `activity_date_raw`. These are genuinely prose/one-off values; forcing them into a lookup table would create a table with thousands of single-use rows and zero reuse value — the opposite of what normalization is for.

**Deliberately *not* built, despite being suggested patterns elsewhere in similar systems:**
- **Skill proficiency levels** — the source questionnaire only captures *which* skills a respondent has, never *how well*. Adding `proficiency_level_id` now would mean inventing data. `member_skills` therefore has no proficiency column; it can be added later as a genuinely additive migration if NCCAA starts collecting it.
- **Full temporal versioning on `provinces`/`districts`** — no boundary change has occurred at these levels since 2015, and none is anticipated; the plain `status` flag is sufficient. Full `valid_from/valid_to`/replacement-chain machinery is reserved for `local_governments`/`wards`, where such changes are realistically observed.
- **A `skill_1..skill_n` or `activity_1..activity_n` style column set** — explicitly rejected per §23; every one-to-many "pick any of these" field became a junction table instead.

---

## M. Future Scalability

- **Additional tracer studies (2085, 2090, …):** add one `tracer_studies` row; every existing `alumni_members`, `ncc_profiles`, and geography row is reused untouched. A returning respondent gets a second `tracer_responses` row, not a duplicate person — this is the entire reason §11/§12's person/response split exists.
- **Additional alumni:** `alumni_members` has no structural ceiling; `BIGINT` PKs support billions of rows well beyond any realistic scale for this organization.
- **Additional organizations/skills/activity types:** all are open lookup tables — NCCAA can add a new organization or skill by inserting one row, with zero schema change and zero impact on historical data.
- **Changing administrative geography:** if MoFAGA merges, splits, or renames a local level, the existing row is marked `status='DEPRECATED'`, `valid_to` is set, and (if applicable) `replaced_by_local_government_id` points at the successor — every historical `participant_addresses` row referencing the old entity remains valid and queryable, while new addresses reference the successor. The same mechanism scales to a hypothetical future 8th province or 78th district: insert a row, nothing downstream breaks, because every fact table references geography by stable surrogate ID, never by name.
- **Growing junction-table volume:** `member_skills`, `member_organizations`, etc. are natural fan-out tables (one member → many rows) — indexed on `alumni_member_id` and the lookup FK, they scale linearly and stay fast at this organization's realistic size (tens of thousands of alumni, not millions).
- **Staging/import layer** means every future Excel/Google-Forms-based data collection round (which is realistically how NCCAA will keep collecting data) goes through the same `data_import_batches` → `raw_tracer_import_rows` → validated production tables pipeline, with `data_correction_log` capturing every manual fix — turning the ad hoc district-cleaning process already performed by hand into a repeatable, auditable procedure.

---

## N. Final Recommended Schema

The design in **sections A–M above is the single recommended schema** — no competing alternative is left open except where §I explicitly compares two address designs and selects Option B. Summary of the binding decisions:

1. **Address model:** Option B — `participant_addresses` with `address_type` discriminator (§I).
2. **Person/response split:** `alumni_members` (durable) separate from `tracer_studies`/`tracer_responses` (survey-scoped) (§J).
3. **Geography:** 5-table hierarchy (`provinces`→`districts`→`local_government_types`/`local_governments`→`wards`) with composite-FK integrity enforcement (§H).
4. **All controlled vocabularies** (18 lookup tables) replace free text throughout.
5. **All multi-select questions** (7 areas) become junction tables.
6. **Emergency readiness and contact preference** are intentionally dual-homed between the survey-history table and a current-state operational table (§J).
7. **`ncc_service_number` is stored without a uniqueness constraint** (§29), and **no skill-proficiency data is invented** (§L) — both are explicit refusals to over-claim precision the source data doesn't have.
8. **A staging/import layer plus a generic correction log** formalizes the manual data-cleaning discipline already demonstrated on this dataset into a permanent, repeatable system component.

This schema is ready for DDL generation and a migration-script design pass — both explicitly out of scope for this deliverable per the task instructions.
