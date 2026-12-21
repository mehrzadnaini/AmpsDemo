# Database

PostgreSQL 18, mapped with EF Core. Table and column names are snake_case.

## Structure
```mermaid
erDiagram
  STATION ||--o{ DEVICE : has
  DEVICE ||--o{ ISSUE : "has issues"
  USER |o--o{ ISSUE : reports
  USER |o--o{ ISSUE : "is assigned"
  ISSUE ||--o{ ISSUE_HISTORY : records
  USER |o--o{ ISSUE_HISTORY : "changed by"

  STATION { int id string code string name enum city float latitude float longitude bool is_active }
  DEVICE { int id int station_id enum model string serial_number bool is_active }
  USER { int id string name string email string password_hash enum role }
  ISSUE { uuid id string title string description enum category enum source enum status enum severity int device_id int reported_by_id int assigned_to_id string resolution_note timestamp resolved_at timestamp deleted_at int deleted_by_id enum delete_reason string delete_note xid version }
  ISSUE_HISTORY { bigint id uuid issue_id enum type enum from_status enum to_status jsonb changes string note int changed_by_id timestamp occurred_at }
```

- **Issue ids are UUIDv7:** time-ordered, so the primary key also sorts issues newest first and serves as the paging cursor.
- **Station and city come from the device,** not from columns on the issue, so they can't disagree.
- **Status:** Open → In progress → Resolved, or Canceled (a real report that needs no work). Deleted is different: a record logged by mistake, soft-deleted with a reason (Duplicate, Wrong record, False alarm…; Other needs a note).
- **History is append-only:** Created, Updated (with field-level old and new values in `jsonb`), StatusChanged, Assigned, Commented, Deleted. Each entry is written in the same transaction as the change.
- **Rules the database enforces, whatever the code does:** a reporter is required unless the source is `AutoDetected`; `resolved_at` is set exactly when the status is Resolved; `deleted_at`, `deleted_by_id` and `delete_reason` are set together; codes are stored uppercase; titles are trimmed.
- **Fixed lists are enums stored by name** (status, severity, city, device model…), so the OpenAPI document lists their values and the app gets them as typed unions.
- **Stations and devices are deactivated, never deleted,** so their issues and history stay.

## Not covered
> **Note:** this is an MVP database structure, built for the brief. A real product needs more thought; below is a proposal, not built.

### Proposed changes
- **Organizations:** stations belong to an organization (operator, parking company…). Data is separated per organization.
- **Service contracts:** to maintain other companies' chargers, a contract links a customer and a provider and covers whole stations or single devices. Access ends with the contract.
- **Manufacturers and models as tables** instead of an enum, so other brands are data. Serial numbers are unique per manufacturer.
- **Access per scope:** a user gets a role on an organization, a station or a single device, inherited downwards (station → its devices), optionally time-limited. Roles are sets of permissions (`issue.view`, `issue.edit`…).
- **Attachments:** any file type (photo, video, PDF, log) in object storage; the table keeps a storage key, type and size.
- **Comments, device status and deadlines:** comments get a table, devices get an in-service status, issues get a `due_at` from their severity.
- **Audit of access changes:** who gave whom which role, on what.

### Updated structure
```mermaid
erDiagram
  ORGANIZATION ||--o{ STATION : owns
  ORGANIZATION ||--o{ SERVICE_CONTRACT : "customer / provider"
  SERVICE_CONTRACT ||--o{ CONTRACT_COVERAGE : covers
  CONTRACT_COVERAGE }o--o| STATION : "station"
  CONTRACT_COVERAGE }o--o| DEVICE : "or device"
  MANUFACTURER ||--o{ DEVICE_MODEL : makes
  DEVICE_MODEL ||--o{ DEVICE : "model of"
  STATION ||--o{ DEVICE : has
  USER ||--o{ ROLE_ASSIGNMENT : has
  ROLE ||--o{ ROLE_ASSIGNMENT : grants
  ROLE_ASSIGNMENT }o--o| STATION : "scope"
  ROLE_ASSIGNMENT }o--o| DEVICE : "or scope"
  DEVICE ||--o{ ISSUE : "has issues"
  ISSUE ||--o{ ISSUE_HISTORY : records
  ISSUE ||--o{ ISSUE_COMMENT : has
  ISSUE ||--o{ ISSUE_ATTACHMENT : has

  ORGANIZATION { int id string name }
  SERVICE_CONTRACT { int customer_id int provider_id date starts_on date ends_on }
  DEVICE { int station_id int model_id string serial_number enum status }
  ROLE_ASSIGNMENT { int user_id int role_id int organization_id int station_id int device_id timestamp valid_until }
  ISSUE { uuid id int device_id int contract_id timestamp due_at }
  ISSUE_ATTACHMENT { uuid issue_id enum kind string content_type bigint size_bytes string storage_key }
```

### Open questions
1. Can someone have access to a single device, not the whole station?
2. Will we service devices we didn't make, for other companies?
3. Can one user have different roles at different stations?
4. Can customers report issues, and what can they see?
5. Which attachment types and sizes are needed, and how long are they kept?
6. Do issues need deadlines by severity?
7. Must the app work fully offline, including attachments?

### Other
- Partitioning large tables (`issue_history` first)
- Allowed status transitions (e.g. reopening a resolved issue)
- Search index (`pg_trgm`)
- Delete and retention policy for users, stations, devices and attachments
- Race conditions on deletes, stations, devices, users and retried creates
