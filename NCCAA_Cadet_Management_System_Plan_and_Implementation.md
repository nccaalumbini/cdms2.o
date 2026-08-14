# NCCAA Nepal Cadet Management System

## Professional System Plan & Implementation Plan

**Document Status:** Proposed / Architecture & Implementation Baseline\
**System Type:** Production-grade Cadet / Alumni Management Platform\
**Primary Stack:** React + Node.js + MySQL + Tailwind CSS + Material UI\
**Deployment Target:** Local development initially; deployment
architecture to be added later\
**Authentication:** Not implemented in Phase 1; architecture must remain
authentication-ready\
**Docker:** Not used; local MySQL installation is the database runtime

------------------------------------------------------------------------

# 1. Executive Summary

The NCCAA Nepal Cadet Management System will be a centralized,
production-grade information management platform for managing
cadets/alumni, NCC records, organizational information, geographic
information, activities, skills, affiliations, imports, reporting, and
future operational workflows.

The existing Excel dataset is **only a source dataset for initial
seeding/import**. The system must not be designed as a "survey system",
and the application/domain model must not contain survey-specific
terminology.

The system should become the authoritative operational database after
the initial migration.

The existing dataset contains important information about people, NCC
history, addresses, organizational affiliations, skills, activities,
emergency readiness, and other useful attributes. The previous data
audit also found substantial data-quality problems, especially free-text
geography, inconsistent formats, duplicated address structures,
conditional-field inconsistencies, and unreliable service-number values.
These findings should directly influence the import and validation
architecture. fileciteturn4file1L54-L70

The platform must therefore be designed around five principles:

1.  **Master data over free text**
2.  **Reusable normalized entities over duplicated columns**
3.  **Validated imports rather than direct Excel-to-production
    insertion**
4.  **Secure server-side validation and parameterized database access**
5.  **Modular architecture that can grow into HRMS/CRM/ERP-level
    functionality**

------------------------------------------------------------------------

# 2. Product Vision

## 2.1 Vision

Build a reliable national-level NCCAA Cadet Management System that
provides a single source of truth for:

-   Cadet/alumni identity
-   NCC history
-   Batch and division
-   NCC rank
-   Training school
-   Permanent and current residence
-   Province/district/local government/ward
-   Committee/organizational affiliation
-   Skills and competencies
-   Social/community activities
-   Emergency/disaster readiness
-   Contact preferences
-   Organizational relationships
-   Data imports
-   Reports and analytics

The system should eventually support NCCAA Nepal's central, provincial,
district, and local organizational operations.

------------------------------------------------------------------------

# 3. Important Domain Decision

## 3.1 The system is NOT a survey-management system

The existing Excel file is an **initial source/import dataset**.

Do not create application entities such as:

-   `survey`
-   `survey_question`
-   `survey_answer`
-   `tracer_study`
-   `tracer_response`

as the core domain model.

Instead, convert useful source information into permanent operational
entities.

For example:

Source Excel:

> Name, Gender, Province, District, Local Level, Batch, Division, NCC
> Rank, Skills

Production database:

``` text
alumni_members
addresses
provinces
districts
local_governments
wards
ncc_batches
ncc_divisions
ncc_ranks
skills
member_skills
```

The source workbook is simply an **import source**.

------------------------------------------------------------------------

# 4. Existing Data: What We Are Starting With

The existing workbook contains two structurally duplicated response
sheets, with one identified as an exact duplicate. The data audit also
identified duplicate/redundant address blocks, empty/orphaned columns,
hidden rows, free-text geographic fragmentation, inconsistent
batch/ward/date formats, and unreliable SN/service-number values.
fileciteturn4file1L64-L70

The meaningful source information can be grouped into:

### Identity

-   Full name
-   Gender
-   Contact number
-   Email

### Geography

-   Permanent province
-   Permanent district
-   Permanent local level
-   Permanent ward
-   Permanent tole
-   Temporary province
-   Temporary district
-   Temporary local level
-   Temporary ward
-   Temporary tole
-   Local-government type

The two address blocks must remain conceptually separate because
permanent and temporary residence are different facts.

### NCC Information

-   Service/SN number
-   Batch
-   Division
-   Training year
-   Passed-out training school
-   Passed-out location
-   NCC rank

The existing audit specifically found that SN NO is unreliable as a
unique identifier and should not become the database primary key.
fileciteturn4file5L211-L217

### Current / Operational Information

-   Current status
-   Study status
-   Association affiliation
-   Association level
-   Other organization affiliation
-   Organization names
-   Skills
-   Social activity participation
-   Activity organizations
-   Activity type
-   Recent program information
-   Emergency readiness
-   Preferred contact method
-   Future plan
-   Suggestions
-   NCC training impact

------------------------------------------------------------------------

# 5. Target Technology Stack

## Frontend

-   React
-   JSX
-   React Router
-   Tailwind CSS
-   Material UI
-   React Hook Form
-   Zod or equivalent schema validation
-   TanStack Query
-   Axios or Fetch abstraction
-   Reusable data-table component
-   Reusable modal/drawer/form components

## Backend

-   Node.js
-   Express.js
-   Modern ES Modules
-   REST API
-   mysql2
-   Transaction support
-   Central validation layer
-   Service/repository architecture
-   Structured logging
-   Security middleware

## Database

-   MySQL 8.x
-   InnoDB
-   utf8mb4
-   Foreign keys
-   Transactions
-   Proper indexes
-   CHECK constraints where supported
-   Explicit unique constraints
-   Migration scripts

## UI

Use:

-   Tailwind CSS for layout/utilities
-   Material UI for complex enterprise controls
-   Consistent design tokens
-   Responsive tables
-   Accessible forms
-   Keyboard-friendly navigation
-   Clear validation/error states
-   Empty/loading/error states
-   Confirmation dialogs for destructive operations

------------------------------------------------------------------------

# 6. Architectural Style

Use a modular monolith initially.

Do NOT start with microservices.

Recommended:

``` text
React Frontend
      |
      | HTTPS / REST
      v
Node.js API
      |
      +-------------------+
      |                   |
      v                   v
Service Layer       Validation Layer
      |
      v
Repository / Data Access
      |
      v
MySQL
```

A modular monolith is appropriate for the current scale and provides
much lower operational complexity than microservices.

The codebase should nevertheless be designed with strong module
boundaries so services can be separated later if required.

------------------------------------------------------------------------

# 7. Recommended Backend Architecture

``` text
server/
├── src/
│   ├── app.js
│   ├── server.js
│   │
│   ├── config/
│   │   ├── env.js
│   │   ├── database.js
│   │   └── constants.js
│   │
│   ├── modules/
│   │   ├── members/
│   │   │   ├── member.controller.js
│   │   │   ├── member.service.js
│   │   │   ├── member.repository.js
│   │   │   ├── member.routes.js
│   │   │   ├── member.validation.js
│   │   │   └── member.mapper.js
│   │   │
│   │   ├── geography/
│   │   ├── ncc/
│   │   ├── organizations/
│   │   ├── skills/
│   │   ├── activities/
│   │   ├── imports/
│   │   ├── reports/
│   │   └── dashboard/
│   │
│   ├── middleware/
│   │   ├── error-handler.js
│   │   ├── request-id.js
│   │   ├── rate-limit.js
│   │   ├── validation.js
│   │   └── not-found.js
│   │
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   │
│   ├── utils/
│   └── shared/
│       ├── constants/
│       ├── enums/
│       └── errors/
│
└── tests/
```

------------------------------------------------------------------------

# 8. Frontend Architecture

``` text
client/
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   ├── routes.jsx
│   │   └── providers.jsx
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── forms/
│   │   ├── tables/
│   │   ├── dialogs/
│   │   ├── navigation/
│   │   └── feedback/
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   ├── members/
│   │   ├── geography/
│   │   ├── ncc/
│   │   ├── organizations/
│   │   ├── skills/
│   │   ├── activities/
│   │   ├── imports/
│   │   └── reports/
│   │
│   ├── hooks/
│   ├── services/
│   │   ├── api/
│   │   └── query/
│   │
│   ├── constants/
│   ├── utils/
│   ├── validators/
│   ├── layouts/
│   ├── styles/
│   └── main.jsx
│
└── tests/
```

Feature-based organization is preferred over a giant global
`components/` directory.

------------------------------------------------------------------------

# 9. Database Architecture

The database should have four logical layers.

## Layer 1 --- Reference / Master Data

Examples:

``` text
provinces
districts
local_government_types
local_governments
wards

genders
member_statuses

ncc_batches
ncc_divisions
ncc_ranks
ncc_training_schools

skills
skill_categories

organizations
organization_types
activity_types
contact_methods
```

These tables contain controlled values.

------------------------------------------------------------------------

## Layer 2 --- Core Domain Data

``` text
alumni_members
addresses
ncc_profiles
member_skills
member_organizations
member_associations
social_activities
emergency_profiles
```

------------------------------------------------------------------------

## Layer 3 --- Import / Data Processing

``` text
import_batches
import_files
import_rows
import_errors
data_correction_logs
```

This layer isolates Excel/source-data problems from production data.

------------------------------------------------------------------------

## Layer 4 --- Reporting / Analytics

Initially, reports can query the normalized transactional database.

Later, if required:

``` text
reporting_views
materialized/summary tables
analytics snapshots
```

Do not build a separate data warehouse during Phase 1.

------------------------------------------------------------------------

# 10. Geographic Master Model

The official geographic hierarchy should be:

``` text
Province
   |
   +-- District
          |
          +-- Local Government
                  |
                  +-- Ward
```

The previous architecture analysis recommends enforcing this hierarchy
using foreign keys and composite foreign keys so invalid combinations
cannot enter the database. For example, a Palpa district cannot be
paired with a Koshi province merely because an application request was
malformed. fileciteturn4file2L84-L95

Core tables:

``` text
provinces
districts
local_government_types
local_governments
wards
```

The local-government type should be reference data rather than arbitrary
text.

------------------------------------------------------------------------

# 11. Local Government Types

Use:

``` text
METROPOLITAN
SUB_METROPOLITAN
MUNICIPALITY
RURAL_MUNICIPALITY
```

Display names:

``` text
महानगरपालिका
उपमहानगरपालिका
नगरपालिका
गाउँपालिका
```

The type should be stored using:

``` text
local_government_type_id
```

not:

``` text
type = "Municipality"
```

------------------------------------------------------------------------

# 12. Address Model

Use a separate address table.

``` text
addresses

id
member_id
address_type
province_id
district_id
local_government_id
ward_id
tole
is_current
valid_from
valid_to
created_at
updated_at
```

Address types:

``` text
PERMANENT
TEMPORARY
```

This is superior to adding:

``` text
permanent_province_id
permanent_district_id
...
temporary_province_id
temporary_district_id
...
```

because the same model can support future address types and address
history.

The previous schema analysis reached the same conclusion: a single
`participant_addresses`-style entity with an address-type discriminator
is more extensible, queryable, and suitable for historical changes.
fileciteturn4file0L12-L20

------------------------------------------------------------------------

# 13. Alumni Member Model

The central person entity:

``` text
alumni_members

id
public_id
full_name
full_name_ne
gender_id
primary_phone
primary_email
status_id
created_at
updated_at
deleted_at
```

Important:

`id` is an internal database identifier.

`public_id` is a non-sequential external identifier.

Do not expose raw database IDs unnecessarily in URLs.

------------------------------------------------------------------------

# 14. NCC Profile

``` text
ncc_profiles

id
member_id
service_number
batch_id
division_id
training_year_bs
training_school_id
passed_out_location
rank_id
created_at
updated_at
```

Do NOT make service/SN number the primary key.

The existing data audit found repeated placeholder/reused SN values, so
uniqueness cannot safely be assumed. fileciteturn4file5L211-L217

------------------------------------------------------------------------

# 15. NCC Master Tables

## ncc_batches

``` text
id
code
name_ne
name_en
description
status
```

## ncc_divisions

``` text
id
code
name_ne
name_en
description
status
```

## ncc_ranks

``` text
id
code
name_ne
name_en
rank_order
description
status
```

## ncc_training_schools

``` text
id
code
name_ne
name_en
district_id
local_government_id
address
status
```

------------------------------------------------------------------------

# 16. Skills

Do not store multiple skills as comma-separated text.

Use:

``` text
skill_categories
skills
member_skills
```

Example:

``` text
skills
------
id
category_id
code
name_ne
name_en
description
status
```

``` text
member_skills
-------------
id
member_id
skill_id
created_at
```

This supports analytics such as:

-   Most common skills
-   Skills by district
-   Skills by batch
-   Skills by province
-   Disaster-management skill availability

The source data contains multi-select skill responses, and the audit
specifically warns that naive comma splitting would incorrectly fragment
options containing internal commas. fileciteturn4file5L213-L216

------------------------------------------------------------------------

# 17. Organizations

Use:

``` text
organizations
organization_types
member_organizations
```

Relationship:

``` text
Member N:M Organization
```

This avoids:

``` text
organization_1
organization_2
organization_3
```

------------------------------------------------------------------------

# 18. Activities

Use:

``` text
activity_types
social_activities
member_activity_types
```

A social activity should contain:

``` text
id
member_id
activity_type_id
title
activity_date
location
organization_id
description
coordination_details
effectiveness
created_at
updated_at
```

The source dataset contains recent activity/program information and
social participation data, so this should become an operational activity
module rather than a permanent "answer field."
fileciteturn4file1L60-L63

------------------------------------------------------------------------

# 19. Emergency Readiness

Use an operational profile:

``` text
emergency_profiles

id
member_id
is_available
contact_method_id
notes
last_verified_at
created_at
updated_at
```

This can later become the foundation for:

-   Emergency volunteer registry
-   Rapid response teams
-   Disaster deployment
-   Medical support registry
-   Communication trees

------------------------------------------------------------------------

# 20. Import System

Excel import is a first-class system feature.

The user should be able to:

1.  Select Excel file
2.  Upload file
3.  Detect workbook/sheet
4.  Preview headers
5.  Map columns
6.  Validate rows
7.  Normalize data
8.  Detect duplicates
9.  Show errors/warnings
10. Preview changes
11. Confirm import
12. Execute transaction
13. Generate import report
14. Preserve import history

Never directly insert uploaded Excel rows into production tables.

------------------------------------------------------------------------

# 21. Import Pipeline

``` text
Excel
  |
  v
Upload
  |
  v
File Validation
  |
  v
Staging
  |
  v
Column Mapping
  |
  v
Row Validation
  |
  v
Normalization
  |
  v
Duplicate Detection
  |
  v
Preview
  |
  v
User Confirmation
  |
  v
Transaction
  |
  v
Production Tables
```

------------------------------------------------------------------------

# 22. Import Database Tables

## import_batches

``` text
id
public_id
file_name
file_hash
source_type
status
total_rows
valid_rows
warning_rows
error_rows
created_by
created_at
completed_at
```

## import_rows

``` text
id
import_batch_id
row_number
raw_data
normalized_data
status
error_message
created_at
```

`raw_data` can be JSON in the staging layer only.

Do NOT use JSON as the primary representation of production member data.

------------------------------------------------------------------------

# 23. Duplicate Detection

The import system must not create duplicate people simply because:

-   name capitalization differs
-   phone formatting differs
-   email differs in case
-   the same person appears in another source file

Create a duplicate-detection service using weighted matching.

Potential signals:

``` text
Phone
Email
Name
NCC service number
Batch
Training school
Address
```

Example:

``` text
Exact phone = very strong
Exact email = very strong
Exact service number = strong but NOT absolute
Name + batch + training school = medium
Name only = weak
```

Potential duplicate matches should go to:

``` text
Import Review
```

rather than being silently merged.

------------------------------------------------------------------------

# 24. Data Import Security

Uploaded Excel files are untrusted input.

The backend must:

-   Validate extension
-   Validate MIME/type
-   Enforce file-size limit
-   Generate server-side filenames
-   Never execute uploaded files
-   Never trust spreadsheet formulas
-   Avoid formula injection when exporting
-   Sanitize cell values
-   Reject malformed workbooks
-   Store files outside executable directories
-   Prevent path traversal
-   Never use the original filename as a filesystem path
-   Never interpolate imported values into SQL
-   Log import activity

------------------------------------------------------------------------

# 25. Security Architecture

Security must be designed from Phase 1 even though authentication is not
yet implemented.

## SQL Injection

NEVER:

``` js
const sql = `SELECT * FROM members WHERE name = '${name}'`;
```

Always use parameterized queries:

``` js
const [rows] = await db.execute(
  'SELECT * FROM alumni_members WHERE full_name = ?',
  [name]
);
```

All database access must use parameter binding.

------------------------------------------------------------------------

# 26. Validation

Validate input at three levels:

``` text
Frontend validation
        ↓
API validation
        ↓
Database constraints
```

Frontend validation improves UX.

Backend validation provides security.

Database constraints protect data integrity.

Never trust frontend validation.

------------------------------------------------------------------------

# 27. URL Security

Do not construct unsafe URLs from user-controlled input.

Use:

``` text
/member/:publicId
```

instead of exposing raw internal IDs where practical.

Validate route parameters.

Reject:

-   malformed IDs
-   unexpected characters
-   path traversal attempts
-   oversized parameters

Do not dynamically construct filesystem paths from URL parameters.

------------------------------------------------------------------------

# 28. HTTP Security

Use appropriate security middleware.

At minimum:

-   Helmet/security headers
-   CORS allowlist
-   Rate limiting
-   Request size limits
-   Strict content types
-   Secure error handling
-   Request IDs
-   Structured logging

Do not expose stack traces in production responses.

------------------------------------------------------------------------

# 29. Error Handling

Never return:

``` json
{
  "error": "SQL syntax error near ..."
}
```

to the client.

Instead:

``` json
{
  "success": false,
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "An unexpected error occurred.",
    "requestId": "..."
  }
}
```

Detailed errors belong in server logs.

------------------------------------------------------------------------

# 30. API Response Standard

Use a consistent response envelope.

Success:

``` json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

Failure:

``` json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request.",
    "details": []
  }
}
```

------------------------------------------------------------------------

# 31. API Versioning

Start with:

``` text
/api/v1
```

Example:

``` text
GET    /api/v1/members
GET    /api/v1/members/:publicId
POST   /api/v1/members
PATCH  /api/v1/members/:publicId
DELETE /api/v1/members/:publicId
```

Geography:

``` text
GET /api/v1/provinces
GET /api/v1/provinces/:id/districts
GET /api/v1/districts/:id/local-governments
GET /api/v1/local-governments/:id/wards
```

Import:

``` text
POST /api/v1/imports
GET  /api/v1/imports
GET  /api/v1/imports/:id
GET  /api/v1/imports/:id/errors
POST /api/v1/imports/:id/validate
POST /api/v1/imports/:id/commit
```

------------------------------------------------------------------------

# 32. Repository / Service / Controller Pattern

Use:

``` text
Controller
   ↓
Service
   ↓
Repository
   ↓
Database
```

Controller:

-   HTTP concerns only

Service:

-   business rules

Repository:

-   database queries

Validation:

-   input structure/business input rules

Mapper:

-   database ↔ API representation

This prevents controllers from becoming giant files.

------------------------------------------------------------------------

# 33. Constants

Do not repeat strings throughout the application.

Bad:

``` js
if (type === 'PERMANENT') {}
```

in 30 places.

Use:

``` js
export const ADDRESS_TYPES = Object.freeze({
  PERMANENT: 'PERMANENT',
  TEMPORARY: 'TEMPORARY',
});
```

Similarly:

``` text
USER_STATUS
IMPORT_STATUS
LOCAL_GOVERNMENT_TYPES
NCC_DIVISIONS
API_ROUTES
ERROR_CODES
PERMISSIONS
```

Use centralized constants.

------------------------------------------------------------------------

# 34. Frontend Component Principles

Avoid giant components such as:

``` text
MemberManagement.jsx
```

with 2,000 lines.

Instead:

``` text
MemberList
MemberFilters
MemberTable
MemberForm
MemberProfile
MemberAddressForm
NccProfileForm
SkillSelector
OrganizationSelector
ImportWizard
ImportPreview
ImportErrors
```

Components should have one clear responsibility.

------------------------------------------------------------------------

# 35. Reusable Enterprise UI

Create reusable:

-   DataTable
-   SearchBox
-   FilterPanel
-   Pagination
-   Modal
-   Drawer
-   ConfirmDialog
-   FormField
-   Select
-   MultiSelect
-   DatePicker
-   EmptyState
-   LoadingState
-   ErrorState
-   StatusBadge
-   StatCard
-   PageHeader
-   Breadcrumb
-   FileUploader

Do not recreate these independently for every module.

------------------------------------------------------------------------

# 36. Data Table Requirements

The member table should support:

-   Server-side pagination
-   Search
-   Sorting
-   Filters
-   Column visibility
-   Export
-   Bulk selection
-   Responsive behavior
-   Loading state
-   Empty state
-   Error state

Never load thousands of records into the browser unnecessarily.

------------------------------------------------------------------------

# 37. Dashboard Architecture

The eventual dashboard should support:

``` text
Total Alumni
Total Cadets
Province Distribution
District Distribution
Local Government Distribution
Gender Distribution
NCC Batch Distribution
NCC Division Distribution
NCC Rank Distribution
Current Status
Skills
Activities
Emergency Readiness
Organization Membership
```

Charts should query aggregated backend endpoints.

Do not fetch the entire member table to calculate charts in React.

------------------------------------------------------------------------

# 38. Reporting Queries

Design indexes around common filters:

``` text
province_id
district_id
local_government_id
ward_id
batch_id
division_id
rank_id
gender_id
status_id
organization_id
skill_id
activity_date
```

Use database aggregation:

``` sql
GROUP BY
```

rather than JavaScript aggregation of entire datasets.

------------------------------------------------------------------------

# 39. Database Indexing Strategy

Every foreign key used for filtering or joining should have an
appropriate index.

Examples:

``` text
addresses(member_id)
addresses(province_id)
addresses(district_id)
addresses(local_government_id)
addresses(ward_id)

ncc_profiles(member_id)
ncc_profiles(batch_id)
ncc_profiles(division_id)
ncc_profiles(rank_id)

member_skills(member_id, skill_id)

member_organizations(member_id, organization_id)
```

Also consider:

``` text
alumni_members(primary_email)
alumni_members(primary_phone)
alumni_members(status_id)
alumni_members(full_name)
```

Do not blindly index every column.

Indexes should be justified by actual query patterns.

------------------------------------------------------------------------

# 40. Transactions

Operations that modify multiple related tables must use transactions.

Example:

Creating a member:

``` text
BEGIN

create member
create address
create NCC profile
create skills
create organizations

COMMIT
```

If any critical operation fails:

``` text
ROLLBACK
```

No partially-created member should remain.

------------------------------------------------------------------------

# 41. Soft Delete

For important operational entities, prefer:

``` text
deleted_at
```

over immediate hard deletion.

Example:

``` text
alumni_members.deleted_at
organizations.deleted_at
activities.deleted_at
```

Reference/master records should normally be deactivated:

``` text
status = INACTIVE
```

rather than deleted.

------------------------------------------------------------------------

# 42. Auditability

The system should eventually have:

``` text
audit_logs
```

with:

``` text
id
actor_id
action
entity_type
entity_id
old_values
new_values
ip_address
user_agent
created_at
```

Authentication is not implemented now, but the architecture must leave
room for `actor_id`.

For now it can be nullable.

------------------------------------------------------------------------

# 43. Authentication-Ready Architecture

Phase 1:

``` text
No authentication
```

But avoid writing code that assumes:

``` text
user = null
```

everywhere.

Instead define an application context:

``` js
requestContext.user
```

which can later be populated by authentication middleware.

Future:

``` text
Authentication
Authorization
RBAC
Permissions
Session/JWT
2FA
Audit
```

------------------------------------------------------------------------

# 44. Future RBAC

Design for:

``` text
SUPER_ADMIN
CENTRAL_ADMIN
PROVINCE_ADMIN
DISTRICT_ADMIN
LOCAL_ADMIN
VIEWER
```

and permissions such as:

``` text
MEMBER_VIEW
MEMBER_CREATE
MEMBER_UPDATE
MEMBER_DELETE

IMPORT_VIEW
IMPORT_CREATE
IMPORT_COMMIT

REPORT_VIEW

GEOGRAPHY_MANAGE

ORGANIZATION_MANAGE
```

Do not implement full RBAC in Phase 1 unless required.

------------------------------------------------------------------------

# 45. Code Quality Standards

Use:

-   ESLint
-   Prettier
-   Consistent naming
-   Small functions
-   Single responsibility
-   Explicit error handling
-   No duplicated business logic
-   No magic strings
-   No magic numbers
-   No giant controllers
-   No giant React components
-   No direct SQL in controllers
-   No database credentials in source code

------------------------------------------------------------------------

# 46. Environment Configuration

Never hard-code:

``` text
database password
JWT secret
API secret
encryption key
```

Use:

``` text
.env
.env.example
```

Example:

``` env
NODE_ENV=development

PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_NAME=nccaa_cadet
DB_USER=root
DB_PASSWORD=

CORS_ORIGIN=http://localhost:5173
```

`.env` must be excluded from Git.

------------------------------------------------------------------------

# 47. Database Naming Convention

Use `snake_case`.

Tables:

``` text
alumni_members
local_governments
ncc_profiles
member_skills
import_batches
```

Columns:

``` text
created_at
updated_at
member_id
province_id
```

Frontend JavaScript can use camelCase if desired:

``` js
memberId
provinceId
createdAt
```

Use a mapper between API and database conventions if necessary.

------------------------------------------------------------------------

# 48. Migration Strategy

Do not manually edit the production database repeatedly.

Create versioned migrations:

``` text
001_create_provinces.sql
002_create_districts.sql
003_create_local_government_types.sql
004_create_local_governments.sql
005_create_wards.sql
006_create_alumni_members.sql
007_create_ncc_tables.sql
008_create_addresses.sql
009_create_skills.sql
010_create_organizations.sql
011_create_activities.sql
012_create_import_tables.sql
```

Every schema change must be reproducible.

------------------------------------------------------------------------

# 49. Seed Data

Seed controlled master data:

``` text
7 provinces
77 districts
753 local governments
all official wards
local government types
NCC divisions
NCC ranks
known NCC batches
skill categories
skills
activity types
organization types
```

Administrative geography should be seeded from authoritative source
data.

The existing Excel values must never become the canonical source for
administrative geography.

------------------------------------------------------------------------

# 50. Initial Data Migration

The cleaned Excel dataset is used once to populate the system.

Migration process:

``` text
Cleaned Excel
     |
     v
Import staging
     |
     v
Geography matching
     |
     v
Person matching
     |
     v
NCC profile creation
     |
     v
Address creation
     |
     v
Skills
     |
     v
Organizations
     |
     v
Activities
     |
     v
Validation
     |
     v
Production database
```

The source dataset should be retained as an import artifact/audit
source, but its questionnaire structure must not become the
application's domain model.

------------------------------------------------------------------------

# 51. Import Mapping

The existing dataset's logical groups include metadata, identity, two
address blocks, contact information, NCC background, current status,
organizational affiliation, skills, social activities, disaster
readiness, future plans, and impact information.
fileciteturn4file1L56-L63

Example mapping:

  Source Data           Production Entity
  --------------------- --------------------------------------
  Name                  alumni_members
  Gender                genders → alumni_members
  Contact               alumni_members
  Email                 alumni_members
  Province              provinces
  District              districts
  Local Level           local_governments
  Ward                  wards
  Tole                  addresses
  Batch                 ncc_batches
  Division              ncc_divisions
  Training Year         ncc_profiles
  Training School       ncc_training_schools
  NCC Rank              ncc_ranks
  Skills                skills + member_skills
  Organizations         organizations + member_organizations
  Social Activities     social_activities
  Emergency readiness   emergency_profiles
  Current status        member_statuses

------------------------------------------------------------------------

# 52. Data Quality Rules

The production database must not allow the historical spreadsheet's
problems to reappear.

Examples:

### Province

Must reference:

``` text
provinces.id
```

### District

Must reference:

``` text
districts.id
```

### Local Government

Must reference:

``` text
local_governments.id
```

### Ward

Must reference:

``` text
wards.id
```

### Batch

Must reference:

``` text
ncc_batches.id
```

### Rank

Must reference:

``` text
ncc_ranks.id
```

No uncontrolled variants.

------------------------------------------------------------------------

# 53. Performance Strategy

The initial dataset is small enough for a normal relational database.

Do not prematurely introduce:

-   Elasticsearch
-   Redis
-   Kafka
-   microservices
-   data warehouse
-   Kubernetes

Start with:

``` text
React
+
Node.js
+
MySQL
```

Optimize only when actual usage demonstrates the need.

------------------------------------------------------------------------

# 54. Caching

Reference data changes rarely.

Later, cache:

``` text
provinces
districts
local governments
wards
batches
ranks
divisions
skills
```

Do not introduce Redis in Phase 1 unless a real requirement appears.

Frontend query caching through TanStack Query is sufficient initially.

------------------------------------------------------------------------

# 55. Backup Strategy

The database must eventually have:

-   Daily backup
-   Weekly full backup
-   Backup verification
-   Restore testing
-   Off-machine backup
-   Retention policy

A backup that has never been restored/tested should not be considered
reliable.

------------------------------------------------------------------------

# 56. Testing Strategy

## Backend

Unit tests:

``` text
services
validators
mappers
normalizers
duplicate detection
```

Integration tests:

``` text
API + MySQL
transactions
foreign keys
imports
```

Security tests:

``` text
SQL injection attempts
invalid IDs
malformed JSON
oversized payloads
path traversal
unauthorized future routes
```

## Frontend

Test:

``` text
forms
validation
tables
filters
import wizard
error states
```

------------------------------------------------------------------------

# 57. Import Testing

Create test files containing:

-   duplicate people
-   invalid district
-   invalid local government
-   invalid ward
-   blank required fields
-   malformed phone
-   malformed email
-   duplicate email
-   duplicate phone
-   Unicode Nepali data
-   Excel date cells
-   formula cells
-   hidden rows
-   duplicate sheets
-   unexpected columns

The import process must fail safely.

------------------------------------------------------------------------

# 58. Logging

Use structured logs.

Example:

``` json
{
  "requestId": "req_123",
  "method": "POST",
  "route": "/api/v1/imports",
  "status": 201,
  "durationMs": 128,
  "timestamp": "..."
}
```

Never log:

-   passwords
-   tokens
-   sensitive personal data unnecessarily
-   full uploaded files

------------------------------------------------------------------------

# 59. Security Threat Model

At minimum protect against:

### Application

-   SQL Injection
-   XSS
-   CSRF where applicable
-   IDOR
-   Path Traversal
-   Mass Assignment
-   Prototype Pollution
-   Malicious file upload
-   Oversized requests
-   Rate abuse
-   Information leakage

### Database

-   SQL injection
-   excessive DB privileges
-   accidental destructive queries
-   invalid foreign-key combinations

### Import

-   malicious workbook
-   formula injection
-   malformed data
-   duplicate insertion
-   path traversal
-   oversized files

------------------------------------------------------------------------

# 60. Mass Assignment Protection

Do not blindly do:

``` js
repository.create(req.body);
```

Instead explicitly select allowed fields.

Example:

``` js
const payload = {
  fullName: body.fullName,
  genderId: body.genderId,
  primaryPhone: body.primaryPhone,
  primaryEmail: body.primaryEmail,
};
```

This prevents unexpected fields from modifying protected database
values.

------------------------------------------------------------------------

# 61. API Validation

Every endpoint must have a schema.

Example:

``` text
POST /members
    ↓
memberCreateSchema
    ↓
controller
    ↓
service
    ↓
repository
```

Reject unexpected and malformed input.

------------------------------------------------------------------------

# 62. Frontend Security

React output should never use unsafe HTML rendering unless absolutely
necessary.

Avoid:

``` jsx
dangerouslySetInnerHTML
```

for user-controlled content.

Escape/display user content normally.

------------------------------------------------------------------------

# 63. UI/UX Direction

The UI should feel like a professional enterprise system.

Design principles:

-   Clean information hierarchy
-   Dense but readable tables
-   Consistent spacing
-   Strong typography
-   Minimal unnecessary decoration
-   Clear primary actions
-   Consistent filters
-   Persistent navigation
-   Responsive layout
-   Accessibility
-   Keyboard navigation
-   Confirmation before destructive actions

Suggested primary navigation:

``` text
Dashboard

Members
  ├── All Members
  ├── Add Member
  ├── Import
  └── Duplicate Review

NCC
  ├── Batches
  ├── Divisions
  ├── Ranks
  └── Training Schools

Geography
  ├── Provinces
  ├── Districts
  ├── Local Governments
  └── Wards

Organizations

Skills

Activities

Emergency Response

Reports

Settings
```

------------------------------------------------------------------------

# 64. Development Phases

## Phase 0 --- Architecture

Deliver:

-   Repository setup
-   Coding standards
-   Environment configuration
-   Database architecture
-   Migration strategy
-   API standards
-   Security baseline

------------------------------------------------------------------------

## Phase 1 --- Database Foundation

Build:

-   MySQL database
-   migrations
-   geography master data
-   NCC master data
-   member schema
-   address schema
-   organization schema
-   skill schema
-   activity schema
-   import schema

Deliverable:

**Stable production database foundation**

------------------------------------------------------------------------

## Phase 2 --- Backend Foundation

Build:

-   Express application
-   database connection
-   error handling
-   validation
-   repository pattern
-   service layer
-   API versioning
-   security middleware
-   logging

Deliverable:

**Secure API foundation**

------------------------------------------------------------------------

## Phase 3 --- Member Management

Build:

-   member list
-   search
-   filters
-   profile
-   create
-   edit
-   address
-   NCC profile
-   skills
-   organizations

Deliverable:

**Core Cadet/Alumni Management**

------------------------------------------------------------------------

## Phase 4 --- Excel Import

Build:

-   upload
-   file validation
-   column mapping
-   staging
-   validation
-   duplicate detection
-   preview
-   commit
-   import history
-   error report

Deliverable:

**Production-grade data import system**

------------------------------------------------------------------------

## Phase 5 --- Dashboard & Reporting

Build:

-   KPI cards
-   geographic analytics
-   NCC analytics
-   demographic analytics
-   skills analytics
-   organization analytics
-   activity analytics
-   export

Deliverable:

**Management dashboard**

------------------------------------------------------------------------

## Phase 6 --- Organization Management

Build:

-   central organization
-   province committees
-   district committees
-   local committees
-   memberships
-   positions
-   committee history

------------------------------------------------------------------------

## Phase 7 --- Security & RBAC

Add:

-   authentication
-   authorization
-   RBAC
-   permissions
-   audit logs
-   session management
-   2FA
-   password policy
-   security monitoring

------------------------------------------------------------------------

# 65. Phase 1 Definition of Done

Before starting the frontend, the database must satisfy:

-   All migrations execute from an empty database
-   Seed data executes successfully
-   Foreign keys work
-   Geographic hierarchy is valid
-   Invalid geography combinations are rejected
-   Master data is normalized
-   Member records can be created
-   Addresses can be created
-   NCC profile can be created
-   Skills can be attached
-   Organizations can be attached
-   Import staging works
-   Rollback works
-   Backup/restore process is documented

------------------------------------------------------------------------

# 66. Phase 2 Definition of Done

Backend must have:

-   API versioning
-   Central error handling
-   Validation
-   Parameterized queries
-   Transactions
-   Security headers
-   CORS policy
-   Request limits
-   Logging
-   Unit tests
-   Integration tests
-   No secrets committed to Git
-   No raw SQL interpolation
-   No stack-trace leakage

------------------------------------------------------------------------

# 67. Phase 3 Definition of Done

Member management must support:

-   Search
-   Filter
-   Pagination
-   Create
-   Edit
-   View profile
-   Address management
-   NCC profile
-   Skills
-   Organization affiliation
-   Activity history
-   Emergency profile

------------------------------------------------------------------------

# 68. Phase 4 Definition of Done

Import must:

-   accept Excel
-   validate workbook
-   detect columns
-   preview rows
-   validate geography
-   normalize values
-   detect duplicates
-   show errors
-   allow correction
-   commit transactionally
-   provide import history
-   preserve source metadata
-   never partially insert a failed batch

------------------------------------------------------------------------

# 69. Git Strategy

Use:

``` text
main
develop
feature/*
fix/*
hotfix/*
```

Commit style:

``` text
feat: add member management module
fix: prevent invalid district selection
refactor: extract address service
security: validate uploaded workbook
docs: add database architecture
```

Never commit:

``` text
.env
database passwords
uploaded Excel files
personal datasets
secrets
```

------------------------------------------------------------------------

# 70. Repository Structure

Recommended root:

``` text
nccaa-cadet-management/
│
├── client/
├── server/
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── docs/
│
├── docs/
│   ├── architecture/
│   ├── api/
│   ├── database/
│   └── security/
│
├── scripts/
├── .gitignore
├── README.md
└── package.json
```

------------------------------------------------------------------------

# 71. Documentation Requirements

Maintain:

``` text
README.md

docs/
├── architecture.md
├── database-schema.md
├── api-conventions.md
├── security.md
├── import-system.md
├── deployment.md
└── coding-standards.md
```

Every major architectural decision should be documented.

------------------------------------------------------------------------

# 72. What NOT To Build Yet

Do not start with:

-   Authentication
-   2FA
-   Chat
-   Video conferencing
-   Notifications
-   Mobile app
-   Microservices
-   Docker
-   Kubernetes
-   Redis
-   Elasticsearch
-   AI
-   Complex workflow engine

First establish the core system correctly.

------------------------------------------------------------------------

# 73. First Implementation Sprint

The first sprint should be:

### Step 1

Create Git repository.

### Step 2

Create:

``` text
client/
server/
database/
docs/
```

### Step 3

Initialize React frontend.

### Step 4

Initialize Node.js backend.

### Step 5

Configure local MySQL.

### Step 6

Create database migrations.

### Step 7

Seed:

``` text
provinces
districts
local_government_types
local_governments
wards
```

### Step 8

Create NCC master tables.

### Step 9

Create alumni/member tables.

### Step 10

Create address model.

### Step 11

Create import/staging model.

### Step 12

Implement backend health check.

### Step 13

Implement geography APIs.

### Step 14

Implement member API.

### Step 15

Only then start the member-management UI.

------------------------------------------------------------------------

# 74. First Milestone

The first usable milestone should be:

> **Cadet Directory MVP**

A user can:

1.  Open dashboard
2.  Search members
3.  Filter by province
4.  Filter by district
5.  Filter by local government
6.  View member
7.  View NCC profile
8.  View addresses
9.  View skills
10. View organization affiliations
11. Add/edit member
12. Import Excel data

This becomes the foundation for all later ERP/HRMS-style modules.

------------------------------------------------------------------------

# 75. Final Architecture

``` text
                    ┌───────────────────────┐
                    │      React UI         │
                    │ Tailwind + Material UI│
                    └───────────┬───────────┘
                                │
                         REST / JSON
                                │
                    ┌───────────▼───────────┐
                    │      Node.js API      │
                    │       Express         │
                    ├───────────────────────┤
                    │ Validation            │
                    │ Security              │
                    │ Controllers           │
                    │ Services              │
                    │ Repositories          │
                    └───────────┬───────────┘
                                │
                         Parameterized SQL
                                │
                    ┌───────────▼───────────┐
                    │       MySQL 8         │
                    ├───────────────────────┤
                    │ Master Data           │
                    │ Members               │
                    │ NCC                    │
                    │ Addresses             │
                    │ Organizations         │
                    │ Skills                │
                    │ Activities            │
                    │ Imports               │
                    │ Audit                 │
                    └───────────────────────┘
```

------------------------------------------------------------------------

# 76. Final Engineering Principles

The project must follow these rules throughout development:

1.  **Database integrity over convenience**
2.  **Server validation over frontend trust**
3.  **Parameterized SQL everywhere**
4.  **No secrets in source code**
5.  **No uncontrolled master-data strings**
6.  **No duplicated business logic**
7.  **No giant components**
8.  **No giant controllers**
9.  **No direct database access from controllers**
10. **No direct Excel-to-production insertion**
11. **Every import is auditable**
12. **Every destructive operation is deliberate**
13. **Use transactions for multi-table operations**
14. **Use reusable components**
15. **Use centralized constants**
16. **Use consistent error codes**
17. **Use versioned database migrations**
18. **Use automated tests**
19. **Design for future authentication**
20. **Design for future RBAC**
21. **Keep the production domain independent from the original
    spreadsheet structure**
22. **Do not sacrifice data integrity for faster development**

------------------------------------------------------------------------

# 77. Final Goal

The end product should not feel like a converted Excel spreadsheet.

It should feel like an enterprise information system.

The Excel file is merely the starting dataset.

The final system should provide:

``` text
                 NCCAA NEPAL
                     │
             ┌───────┴────────┐
             │                │
         MASTER DATA       OPERATIONS
             │                │
       Geography          Members
       NCC Masters        Organizations
       Skills             Activities
       Organizations      Emergency
             │                │
             └───────┬────────┘
                     │
                 ANALYTICS
                     │
             Dashboards
             Reports
             Statistics
```

The architecture must allow the platform to grow from a Cadet Management
System into a broader NCCAA organizational management platform without
requiring a complete rewrite.

**This document is the implementation baseline.**
