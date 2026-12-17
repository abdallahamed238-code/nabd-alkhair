import { neon } from "@neondatabase/serverless";

type Sql = ReturnType<typeof neon>;

let client: Sql | null = null;
let schemaReady: Promise<void> | null = null;

const DIRECT_DB_URL = "postgresql://neondb_owner:npg_Tgmnjl94exzw@ep-lively-rain-bd65uomg-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";
const DIRECT_FOUNDER = "mmmm5656";

export function dbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL || DIRECT_DB_URL);
}

export function founderUsername(): string {
  return (process.env.FOUNDER_PI_USERNAME || DIRECT_FOUNDER).trim().replace(/^@/, "").toLowerCase();
}

async function createSchema(sql: Sql) {
  await sql`CREATE TABLE IF NOT EXISTS pb_users (
    uid text PRIMARY KEY,
    username text NOT NULL,
    first_seen timestamptz NOT NULL DEFAULT now(),
    last_seen timestamptz NOT NULL DEFAULT now(),
    blocked boolean NOT NULL DEFAULT false,
    seen_at timestamptz NOT NULL DEFAULT 'epoch'
  )`;
  await sql`CREATE TABLE IF NOT EXISTS pb_staff (
    id text PRIMARY KEY,
    pi_username text NOT NULL,
    name text NOT NULL,
    role text NOT NULL,
    active boolean NOT NULL DEFAULT true,
    permissions jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    deleted_at timestamptz
  )`;
  await sql`CREATE TABLE IF NOT EXISTS pb_requests (
    id text PRIMARY KEY,
    owner_uid text NOT NULL,
    status text NOT NULL,
    archived boolean NOT NULL DEFAULT false,
    data jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS pb_documents (
    id text PRIMARY KEY,
    request_id text NOT NULL,
    owner_uid text NOT NULL,
    name text NOT NULL,
    mime text NOT NULL,
    size integer NOT NULL,
    content text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS pb_audit (
    id bigserial PRIMARY KEY,
    at timestamptz NOT NULL DEFAULT now(),
    actor text NOT NULL,
    role text NOT NULL,
    action text NOT NULL,
    target text
  )`;
  await sql`CREATE TABLE IF NOT EXISTS pb_backups (
    id text PRIMARY KEY,
    at timestamptz NOT NULL DEFAULT now(),
    by text NOT NULL,
    request_count integer NOT NULL,
    doc_count integer NOT NULL,
    payload jsonb NOT NULL
  )`;
  await sql`CREATE TABLE IF NOT EXISTS pb_messages (
    id text PRIMARY KEY,
    uid text NOT NULL,
    username text NOT NULL,
    subject text NOT NULL,
    message text NOT NULL,
    at timestamptz NOT NULL DEFAULT now(),
    handled boolean NOT NULL DEFAULT false
  )`;
  await sql`CREATE TABLE IF NOT EXISTS pb_settings (
    key text PRIMARY KEY,
    value jsonb NOT NULL
  )`;
  await sql`CREATE OR REPLACE FUNCTION pb_audit_immutable() RETURNS trigger AS $$
    BEGIN RAISE EXCEPTION 'سجل الإجراءات للإضافة فقط'; END;
    $$ LANGUAGE plpgsql`;
  await sql`DROP TRIGGER IF EXISTS pb_audit_no_change ON pb_audit`;
  await sql`CREATE TRIGGER pb_audit_no_change BEFORE UPDATE OR DELETE ON pb_audit
    FOR EACH ROW EXECUTE FUNCTION pb_audit_immutable()`;
}

export async function db(): Promise<Sql> {
  if (!client) client = neon((process.env.DATABASE_URL || DIRECT_DB_URL) as string);
  const sql = client;
  if (!schemaReady) {
    schemaReady = createSchema(sql).catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
  return sql;
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}