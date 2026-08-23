# Supabase Dashboard setup

Create these tables manually in Supabase Dashboard -> Table Editor. No SQL migration is required.

Use `text` primary keys for the existing application IDs (`EXP-001`, `CG-2041`, etc.). Use `timestamptz` defaults of `now()` for timestamp columns where noted. Keep Row Level Security enabled and add policies in the Supabase Dashboard that allow the application users to select and insert/update the records they need.

## expeditions

| Column | Type | Required | Notes |
|---|---|---:|---|
| id | text | yes | Primary key |
| name | text | yes | |
| location | text | yes | |
| leader | text | yes | |
| status | text | yes | `planning`, `active`, `completed`, `at_risk`, or `cancelled` |
| start_date | date | yes | |
| end_date | date | no | |
| progress | integer | yes | 0-100 |
| personnel_count | integer | yes | default 0 |
| waypoints | jsonb | yes | default `[]`; itinerary objects |
| route | jsonb | yes | route object with summary, currentLocation, nextDestination, fuelCheckpoints, estimatedTimeline |
| contingency_plan | text | yes | |
| weather_status | text | yes | |
| created_at | timestamptz | yes | default `now()` |
| updated_at | timestamptz | yes | default `now()` |

## cargo

| Column | Type | Required | Notes |
|---|---|---:|---|
| id | text | yes | Primary key |
| manifest_id | text | yes | |
| description | text | yes | |
| type | text | no | |
| status | text | yes | `staged`, `in_transit`, `delivered`, or `discrepancy` |
| origin | text | yes | |
| destination | text | yes | |
| current_location | text | no | |
| eta | text | no | Display value such as `25 Aug 2026` |
| priority | text | no | |
| expedition_id | text | no | Foreign key to `expeditions.id` |
| weight_kg | numeric | yes | default 0 |
| created_at | timestamptz | yes | default `now()` |
| updated_at | timestamptz | yes | default `now()` |

## inventory

| Column | Type | Required | Notes |
|---|---|---:|---|
| id | text | yes | Primary key |
| name | text | yes | |
| category | text | yes | |
| quantity | numeric | yes | |
| unit | text | yes | |
| reorder_threshold | numeric | yes | default 0 |
| available_quantity | numeric | no | |
| assigned_quantity | numeric | no | |
| location | text | yes | |
| condition | text | no | |
| expedition_id | text | no | Foreign key to `expeditions.id` |
| created_at | timestamptz | yes | default `now()` |
| updated_at | timestamptz | yes | default `now()` |

## personnel

| Column | Type | Required | Notes |
|---|---|---:|---|
| id | text | yes | Primary key |
| name | text | yes | |
| role | text | yes | |
| status | text | yes | `in_field`, `in_transit`, `at_base`, or `overdue` |
| current_location | text | yes | |
| last_check_in | timestamptz | yes | default `now()` |
| expedition_id | text | no | Foreign key to `expeditions.id` |
| communication_status | text | no | |
| deployment_date | date | no | |
| created_at | timestamptz | yes | default `now()` |
| updated_at | timestamptz | yes | default `now()` |

## alerts

| Column | Type | Required | Notes |
|---|---|---:|---|
| id | text | yes | Primary key |
| expedition_id | text | no | Foreign key to `expeditions.id` |
| severity | text | yes | `info`, `watch`, or `critical` |
| title | text | yes | |
| detail | text | yes | |
| timestamp | text | no | Display value such as `35m ago` |
| created_at | timestamptz | yes | default `now()` |

Foreign keys should use `ON DELETE SET NULL` for the nullable `expedition_id` columns.

## Environment

Copy `.env.example` to `.env.local` and add values from Supabase Project Settings -> API:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Do not commit `.env.local` or service-role keys. Enter demo records manually through Table Editor after the tables exist.
