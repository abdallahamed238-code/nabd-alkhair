import type { StaffAccount, StaffPermissions, StaffRole } from "@/lib/types";
import { db, founderUsername } from "./db";

interface PiIdentity {
  uid: string;
  username: string;
}

const verified = new Map();

/** Confirms the access token with Pi servers, so the identity cannot be forged by the client. */
async function verifyToken(token: string): Promise {
  const hit = verified.get(token);
  if (hit && hit.expires > Date.now()) return hit.identity;
  try {
const res = await fetch("https://api.minepi.com/v2/me", {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { uid?: string; username?: string };
    if (!body.uid) return null;
    const identity = { uid: body.uid, username: body.username ?? body.uid };
    if (verified.size > 500) verified.clear();
    verified.set(token, { identity, expires: Date.now() + 5 * 60_000 });
    return identity;
  } catch {
    return null;
  }
}

export const FULL_PERMISSIONS: StaffPermissions = {
  viewDocuments: true,
  changeStatus: true,
  exportReports: true,
};

export function defaultPermissions(role: StaffRole): StaffPermissions {
  if (role === "founder" || role === "deputy_founder") return FULL_PERMISSIONS;
  if (role === "intake") return { viewDocuments: true, changeStatus: true, exportReports: false };
  if (role === "verification") return { viewDocuments: true, changeStatus: true, exportReports: false };
  return { viewDocuments: false, changeStatus: false, exportReports: true };
}

export interface Actor {
  uid: string;
  username: string;
  role: StaffRole | null;
  staff: StaffAccount | null;
  blocked: boolean;
  seenAt: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToStaff(row: any): StaffAccount {
  return {
    id: row.id,
    name: row.name,
    piUsername: row.pi_username,
    role: row.role,
    active: row.active,
    permissions: row.permissions,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : undefined,
    deletedAt: row.deleted_at ? new Date(row.deleted_at).toISOString() : undefined,
  };
}

export async function resolveActor(req: Request): Promise<Actor | null> {
  const header = req.headers.get("authorization") ?? "";
  if (!header.startsWith("Bearer ")) return null;
  const identity = await verifyToken(header.slice(7));
  if (!identity) return null;

  const sql = await db();
  const users = (await sql`
    INSERT INTO pb_users (uid, username) VALUES (${identity.uid}, ${identity.username})
    ON CONFLICT (uid) DO UPDATE SET username = EXCLUDED.username, last_seen = now()
    RETURNING blocked, seen_at
  `) as { blocked: boolean; seen_at: string }[];
  const user = users[0];
  const seenAt = new Date(user.seen_at).toISOString();

  const lower = identity.username.toLowerCase();
  if (founderUsername() && lower === founderUsername()) {
    const staff: StaffAccount = {
      id: "founder",
      name: "Mohamed Fathy",
      piUsername: identity.username,
      role: "founder",
      active: true,
      permissions: FULL_PERMISSIONS,
    };
    return { ...identity, role: "founder", staff, blocked: false, seenAt };
  }

  const rows = (await sql`
    SELECT * FROM pb_staff
    WHERE lower(pi_username) = ${lower} AND deleted_at IS NULL AND active = true
    LIMIT 1
  `) as unknown[];
  const staff = rows[0] ? rowToStaff(rows[0]) : null;
  return {
    ...identity,
    role: staff ? staff.role : null,
    staff,
    blocked: user.blocked,
    seenAt,
  };
}

export function actorName(actor: Actor): string {
  return actor.staff?.name ?? actor.username;
}