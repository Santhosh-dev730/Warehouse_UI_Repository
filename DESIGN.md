# Design & Architecture Decisions

## 1. Interpretation of the Brief
- The warehouse floor is a **5×5 grid** (`A–E` columns, `1–5` rows).
- `A1` is a transient transfer point where pallets enter and leave; it never holds stock.
- The remaining **24 cells** (`A2–E5`) are storage locations, each holding at most 1 pallet.
- Operations complete immediately in the database via atomic transactions.

## 2. Architecture & Data Relationships
- **Frontend:** React + TypeScript + Tailwind CSS (`src/pages/`, `src/components/`, `src/api.ts`, `src/AuthContext.tsx`).
- **Backend:** Django REST Framework with 4 focused apps:
  - `accounts`: Custom `User` model (`role`: `admin`, `auditor`, `technician`), JWT login, and admin user CRUD.
  - `warehouse`: `Location` (`A1`–`E5`) and `Shuttle` (`SH-01`) models, map endpoint, and `seed_demo` management command.
  - `pallets`: `Pallet` model with `OneToOneField` to `Location` (nullable when unloaded) and atomic Load/Unload endpoints.
  - `dashboard`: `OccupancySnapshot` storing daily occupied/free counts for the 7-day chart.

## 3. Role-Based Access Control (RBAC)
Permissions are enforced on the Django API (`IsAdmin`, `IsAuditorOrAdmin`, `IsTechnicianOrAdmin`) and reflected in the React navigation and buttons:
- **Admin:** Full access + User Management (`/api/users/`).
- **Auditor:** Read-only map, shuttle status, and Auditor Dashboard (`/api/dashboard/`).
- **Technician:** Map, shuttle status, and Load/Unload operations (`/api/pallets/load/`, `/api/pallets/unload/`).

## 4. Validation, Concurrency, and Sync
- **Concurrency:** `LoadPalletView` and `UnloadPalletView` wrap updates in `transaction.atomic()` with `select_for_update()` on the `Location` row so two concurrent requests cannot double-book a cell.
- **5-Second Sync:** `WarehouseMapPage` polls `GET /api/warehouse/map/` every 3 seconds when the browser tab is visible, and also refreshes immediately after Load/Unload.
- **Accessibility:** Storage cells use both color (green/red) and explicit text badges (`FREE` / `OCCUPIED` / `TRANSFER`).

## 5. Historical Chart Definition
- The 7-day chart displays daily `occupied_count` and `free_count` out of 24 storage locations.
- The prior 6 days are seeded reproducibly by `seed_demo` as synthetic historical snapshots.
- Today's bar is dynamically updated by `OccupancySnapshot.update_today()` whenever a pallet is loaded or unloaded, so it always matches the live warehouse state.

## 6. Trade-offs & Limitations
- Polling every 3 seconds was chosen over WebSockets for simplicity and reliability on free-tier hosting.
- Local evaluation uses SQLite via `SQLITE_PATH`; hosted deployment should use a persistent relational database (e.g., PostgreSQL) rather than an ephemeral container filesystem.
