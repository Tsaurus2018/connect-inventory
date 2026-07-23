/*
# Create inventory, loans, and settings tables for Connect & Recover inventory log

## Overview
This migration creates the three data tables that power the Connect & Recover
Program Inventory Check-Out / Check-In Log. The app is a single-tenant internal
tool with a client-side password gate (no Supabase auth), so all tables allow
anon + authenticated full CRUD.

## New Tables

### inventory
Stores master equipment records.
- id (text, primary key) — app-generated equipment ID e.g. "EQP-123456"
- name (text, not null) — item description
- category (text) — item category
- total_quantity (int, not null, default 0) — total units owned
- available_quantity (int, not null, default 0) — currently available units
- location (text) — default storage location
- created_at (timestamptz, default now())

### loans
Stores check-out / check-in transaction records.
- id (text, primary key) — transaction ID e.g. "CO-2026-0001"
- status (text, not null, default 'Active') — 'Active' or 'Returned'
- checkout_date (text) — date of check-out (ISO date string)
- data (jsonb, not null) — full form payload (borrower info, items array, signatures, etc.)
- created_at (timestamptz, default now())

### settings
Stores shared list settings (stations and categories).
- id (text, primary key) — 'stations' or 'categories'
- list (jsonb, not null, default '[]') — array of string values
- created_at (timestamptz, default now())

## Security
- RLS enabled on all three tables.
- Single-tenant, no Supabase auth: policies allow anon + authenticated full CRUD
  (USING (true) / WITH CHECK (true)) because the data is intentionally shared
  across all users of this internal tool.

## Important Notes
1. No user_id columns or auth.uid() checks — the app uses a client-side password
   gate, not Supabase auth, so the anon-key client must be able to read/write.
2. The loans table stores the full form as jsonb for flexibility; status and
   checkout_date are extracted to top-level columns for easy filtering/sorting.
3. All policies are dropped before (re)creation so this migration is safe to re-run.
*/

CREATE TABLE IF NOT EXISTS inventory (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text,
  total_quantity integer NOT NULL DEFAULT 0,
  available_quantity integer NOT NULL DEFAULT 0,
  location text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_inventory" ON inventory;
CREATE POLICY "anon_select_inventory" ON inventory FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_inventory" ON inventory;
CREATE POLICY "anon_insert_inventory" ON inventory FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_inventory" ON inventory;
CREATE POLICY "anon_update_inventory" ON inventory FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_inventory" ON inventory;
CREATE POLICY "anon_delete_inventory" ON inventory FOR DELETE
  TO anon, authenticated USING (true);


CREATE TABLE IF NOT EXISTS loans (
  id text PRIMARY KEY,
  status text NOT NULL DEFAULT 'Active',
  checkout_date text,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE loans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_loans" ON loans;
CREATE POLICY "anon_select_loans" ON loans FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_loans" ON loans;
CREATE POLICY "anon_insert_loans" ON loans FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_loans" ON loans;
CREATE POLICY "anon_update_loans" ON loans FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_loans" ON loans;
CREATE POLICY "anon_delete_loans" ON loans FOR DELETE
  TO anon, authenticated USING (true);


CREATE TABLE IF NOT EXISTS settings (
  id text PRIMARY KEY,
  list jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_settings" ON settings;
CREATE POLICY "anon_select_settings" ON settings FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_settings" ON settings;
CREATE POLICY "anon_insert_settings" ON settings FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_settings" ON settings;
CREATE POLICY "anon_update_settings" ON settings FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_settings" ON settings;
CREATE POLICY "anon_delete_settings" ON settings FOR DELETE
  TO anon, authenticated USING (true);
