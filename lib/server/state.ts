import type {
  AuditEntry,
  BackupMeta,
  HelpRequest,
  PublicCase,
  StaffAccount,
  SupportMessage,
  UserRecord,
} from "@/lib/types";
import { ROLE_SCOPE, canSeePersonalData } from "@/lib/platform-config";
import { summarizeRequests } from "@/lib/reports";
import { db } from "./db";
import { rowToStaff, type Actor } from "./auth";

/* eslint-disable @typescript-eslint/no-explicit-any */
const iso = (v: any) => new Date(v).toISOString();

export async function loadAllRequests(): Promise<HelpRequest[]> {
  const sql = await db();
  const rows = (await sql`SELECT data, status, archived FROM pb_requests ORDER BY updated_at DESC`) as any[];
  return rows.map((r) => ({ ...r.data, status: r.status, archived: r.archived }));
}

function redact(r: HelpRequest): HelpRequest {
  return {
    ...r,
    ownerUid: "",
    ownerName: "—",
    details: "",
    representativeName: undefined,
    relationOrAuthority: undefined,
    documents: r.documents.map((d) => ({ ...d, name: "مرفق" })),
  };
}

export function visibleRequests(actor: Actor, all: HelpRequest[]): HelpRequest[] {
  const own = all.filter((r) => r.ownerUid === actor.uid);
  const role = actor.role;
  if (!role) return own;
  const scope = ROLE_SCOPE[role];
  let staffView = all.filter((r) => scope.includes(r.status));
  if (role !== "founder" && role !== "deputy_founder") staffView = staffView.filter((r) => !r.archived);
  if (!canSeePersonalData(role)) staffView = staffView.map(redact);
  const merged = new Map<string, HelpRequest>();
  own.forEach((r) => merged.set(r.id, r));
  staffView.forEach((r) => {
    if (!merged.has(r.id)) merged.set(r.id, r);
  });
  return Array.from(merged.values());
}

export async function loadEnabledGovernorates(): Promise<string[]> {
  try {
    const sql = await db();
    const rows = (await sql`SELECT value FROM pb_settings WHERE key = 'enabled_governorates' LIMIT 1`) as { value: unknown }[];
    if (rows.length > 0 && Array.isArray(rows[0].value) && rows[0].value.length > 0) {
      return rows[0].value.filter((v): v is string => typeof v === "string");
    }
  } catch (e) {
    console.error("[platform] loadEnabledGovernorates fallback", e);
  }
  return ["الشرقية"];
}
export async function buildState(actor: Actor) {
  const sql = await db();
  const all = await loadAllRequests();

  const publicCases: PublicCase[] = all
    .filter((r) => r.status === "approved" && r.consentPublic)
    .map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      otherCategory: r.otherCategory,
      governorate: r.governorate,
      summary: r.summary,
      approvedAt: r.history.find((h) => h.status === "approved")?.at ?? r.updatedAt,
    }))
    .sort((a, b) => b.approvedAt.localeCompare(a.approvedAt));

  const role = actor.role;
  const isTopAdmin = role === "founder" || role === "deputy_founder";
  let audit: AuditEntry[] = [];
  let staff: StaffAccount[] = [];
  let backups: BackupMeta[] = [];
  let users: UserRecord[] = [];
  let messages: SupportMessage[] = [];

  if (isTopAdmin || role === "oversight") {
    const rows = (await sql`SELECT * FROM pb_audit ORDER BY id DESC LIMIT 500`) as any[];
    audit = rows.map((r) => ({
      id: String(r.id),
      at: iso(r.at),
      actor: r.actor,
      role: r.role,
      action: r.action,
      target: r.target ?? undefined,
    }));
  }

  if (isTopAdmin) {
    staff = ((await sql`SELECT * FROM pb_staff ORDER BY created_at`) as any[]).map(rowToStaff);
    backups = ((await sql`
      SELECT id, at, by, request_count, doc_count FROM pb_backups ORDER BY at DESC
    `) as any[]).map((b) => ({
      id: b.id,
      at: iso(b.at),
      by: b.by,
      requestCount: b.request_count,
      documentCount: b.doc_count,
    }));
    const counts = new Map<string, number>();
    all.forEach((r) => counts.set(r.ownerUid, (counts.get(r.ownerUid) ?? 0) + 1));
    users = ((await sql`SELECT * FROM pb_users ORDER BY last_seen DESC LIMIT 500`) as any[]).map(
      (u) => ({
        uid: u.uid,
        username: u.username,
        firstSeen: iso(u.first_seen),
        lastSeen: iso(u.last_seen),
        blocked: u.blocked,
        requestCount: counts.get(u.uid) ?? 0,
      }),
    );
    messages = ((await sql`SELECT * FROM pb_messages ORDER BY at DESC LIMIT 200`) as any[]).map(
      (m) => ({
        id: m.id,
        username: m.username,
        subject: m.subject,
        message: m.message,
        at: iso(m.at),
        handled: m.handled,
      }),
    );
  }

  return {
    me: {
      uid: actor.uid,
      username: actor.username,
      blocked: actor.blocked,
      seenAt: actor.seenAt,
    },
    role,
    actor: actor.staff,
    requests: visibleRequests(actor, all),
    publicCases,
    summary: summarizeRequests(all),
    audit,
    staff,
    backups,
    users,
    messages,
    enabledGovernorates: await loadEnabledGovernorates(),
  };
}

export async function writeAudit(
  actor: { name: string; roleLabel: string },
  action: string,
  target?: string,
) {
  const sql = await db();
  await sql`INSERT INTO pb_audit (actor, role, action, target)
    VALUES (${actor.name}, ${actor.roleLabel}, ${action}, ${target ?? null})`;
}

export async function saveRequest(r: HelpRequest) {
  const sql = await db();
  await sql`
    INSERT INTO pb_requests (id, owner_uid, status, archived, data, created_at, updated_at)
    VALUES (${r.id}, ${r.ownerUid}, ${r.status}, ${Boolean(r.archived)}, ${JSON.stringify(r)}::jsonb, ${r.createdAt}, ${r.updatedAt})
    ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, archived = EXCLUDED.archived,
      data = EXCLUDED.data, updated_at = EXCLUDED.updated_at
  `;
}

export async function loadRequest(id: string): Promise<HelpRequest | null> {
  const sql = await db();
  const rows = (await sql`SELECT data, status, archived FROM pb_requests WHERE id = ${id}`) as any[];
  if (!rows[0]) return null;
  return { ...rows[0].data, status: rows[0].status, archived: rows[0].archived };
}