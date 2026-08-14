# Database Schema

MySQL 8.x, InnoDB, `utf8mb4` / `utf8mb4_unicode_ci` throughout. 41 tables
across 25 forward-only migrations in `database/migrations/` (see that
directory's own README for the migration-runner mechanics and the
non-atomic-DDL caveat).

## Layers

**Reference/master data** — controlled vocabularies, rarely written after
seeding: `provinces`, `districts`, `local_government_types`,
`local_governments`, `wards`, `genders`, `member_statuses`, `ncc_divisions`,
`ncc_ranks`, `ncc_training_schools`, `ncc_batches`, `skill_categories`,
`skills`, `organization_types`, `organizations`, `activity_types`,
`contact_methods`, `life_statuses`, `education_levels`,
`association_levels`, `activity_barrier_reasons`, `future_plan_options`,
`training_impact_options`.

**Core domain** — the operational data this system exists to manage:
`alumni_members`, `addresses`, `ncc_profiles`, `member_skills`,
`member_organizations`, `member_activity_types`, `social_activities`,
`member_contact_preferences`, `emergency_profiles`,
`alumni_association_memberships`, `member_activity_barriers`,
`member_future_plans`, `member_training_impacts`.

**Import/staging** — isolates untrusted source data from production tables.
Application code now exists (`server/src/modules/imports/`, see
`docs/architecture/import-lifecycle.md`): `import_batches`, `import_rows`,
`import_errors`, `import_row_field_resolutions`, `data_correction_logs`.

**Audit**: `audit_logs` (polymorphic `entity_type`/`entity_id`, nullable
`actor_id` until authentication exists), `schema_migrations` (migration
tracking, not domain data).

## Geography hierarchy — composite foreign keys

```
provinces → districts → local_governments → wards
```

`addresses` stores `province_id`, `district_id`, `local_government_id`,
`ward_id` directly (not just the leaf `ward_id`) so it can filter/report at
any level without joining up the whole chain every time. To stop that
denormalization from allowing inconsistent combinations (a district from one
province paired with another province's ID), each level carries a composite
FK into the level above:

```sql
districts.province_id            → provinces.id
local_governments.district_id    → districts.id
addresses.(district_id, province_id)           → districts(id, province_id)
addresses.(local_government_id, district_id)    → local_governments(id, district_id)
addresses.(ward_id, local_government_id)        → wards(id, local_government_id)
```

This requires `districts`, `local_governments`, and `wards` to each carry a
`UNIQUE(id, <parent_id>)` index (in addition to their primary key) — that's
what makes the composite FK possible. Verified live: MySQL rejects an insert
that pairs a valid `district_id` with the wrong `province_id`.

### Geography data status

| Table | Seeded | Required | Status |
|---|---|---|---|
| `provinces` | 7 | 7 | Complete |
| `districts` | 77 (English names; `name_ne` null) | 77 | Structurally complete, Nepali names pending a verified source |
| `local_government_types` | 4 | 4 | Complete |
| `local_governments` | 753 | 753 | Complete — see provenance below |
| `wards` | 6,743 | ~6,743 | Complete — see provenance below |

`database/seeds/01-geography.js` loads `local_governments`/`wards` from CSV
files under `database/seeds/data/` (`local_governments.csv`, `wards.csv`),
upserted via `ON DUPLICATE KEY UPDATE`, safe to re-run.

**Provenance**: built from `nightmaregaurav/addressdb-nepal`
(`local_level.sql`, `district.sql`), whose own README states its local-level
data is auto-crawled monthly from `sthaniya.gov.np` (Nepal's official local
government GIS portal). That crawl covered 752 of the 753 known local
governments and left one (`Bansagadhi`, Bardiya) with an unclassified type.
Both gaps were independently verified and corrected before seeding:

- **Bansagadhi** (Bardiya district) — confirmed a Municipality (9 wards) via
  independent sources (Ekantipur Election 2079, collegenp.com), not left
  unclassified.
- **Likhu Rural Municipality** (Okhaldhunga district) — entirely absent from
  the crawl; added from `en.wikipedia.org/wiki/Likhu_Rural_Municipality,_Okhaldhunga`
  (Rural Municipality, 9 wards).

After both corrections: 753 local governments, 6,743 wards, matching the
commonly-cited national totals; per-province local-government counts match
the official province-level breakdown (Koshi 137, Madhesh 136, Bagmati 119,
Gandaki 85, Lumbini 109, Karnali 79, Sudurpashchim 88) exactly, and
Kathmandu Metropolitan City's ward count (32) matches the well-known figure.
District names from the source were mapped onto this repo's existing 77
`districts` rows by name (with an alias table for known spelling/naming
variants — `Tehrathum`→`Terhathum`, `Nawalparasi East`→`Nawalpur`,
`Nawalparasi West`→`Parasi`, `Rukum East`→`Eastern Rukum`, `Rukum
West`→`Western Rukum`), not by trusting the source's own numeric district
IDs. Ward names/numbers beyond the sequential `ward_number` are not sourced
from anywhere (Nepali wards are not individually named) — `wards.name_en`/
`name_ne` are `NULL` throughout, matching the pre-existing Kathmandu-only
seed's convention.

## Alumni member model

- `alumni_members.id` is an internal surrogate key, never exposed externally.
- `public_id` (UUID) is the external identifier used in API routes
  (`/api/v1/members/:publicId`).
- `primary_email` (unique, canonical) and `self_reported_email` (as typed,
  never overwritten by the canonical value) are deliberately separate
  columns — see `docs/architecture/import-lifecycle.md` ("Email strategy")
  for why. `life_status_id` / `education_level_id` are nullable FKs into the
  new `life_statuses` / `education_levels` lookup tables.
- No Excel field is ever used as `public_id` — it is always a freshly
  generated `randomUUID()`, both for members created via the API and for
  members created by the importer.
- `ncc_service_number` lives on `ncc_profiles`, not `alumni_members`, and is
  **not** unique — the source data audit found repeated/placeholder SN
  values, so uniqueness can't be assumed.
- Soft delete via `deleted_at`; `member.repository.js` filters it on every
  read. Related tables (`addresses`, `member_skills`, etc.) have
  `ON DELETE CASCADE` back to `alumni_members.id` as a safety net for a
  hard delete, but the application only ever soft-deletes, so those
  cascades are not part of the normal code path.

## Known test data

A handful of synthetic records exist in `alumni_members` (and, in the
development database, a staged-but-not-committed import batch from the real
2,064-row source workbook — see `docs/architecture/import-lifecycle.md`)
from manual verification during development. Not removed as part of this
pass — deleting data wasn't in scope. Decide what to keep before any real
import commit runs against a shared environment.
