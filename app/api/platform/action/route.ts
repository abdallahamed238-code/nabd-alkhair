export const runtime = 'edge';
import { NextResponse } from "next/server";
import type {
  ApplicantType,
  CategoryId,
  HelpRequest,
  RequestStatus,
  StaffPermissions,
  StaffRole,
} from "@/lib/types";
import {
  BACKUP_LIMIT,
  CATEGORIES,
  GOVERNORATES,
  OPEN_STATUSES,
  ROLE_META,
  ROLE_SCOPE,
  TRANSITION_NOTE_REQUIRED,
  allowedTransitions,
} from "@/lib/platform-config";
import { actorName, defaultPermissions, resolveActor, type Actor } from "@/lib/server/auth";
import { db, dbConfigured, founderUsername, newId } from "@/lib/server/db";
import {
  loadAllRequests,
  loadEnabledGovernorates,
  loadRequest,
  saveRequest,
  writeAudit,
} from "@/lib/server/state";

export const dynamic = "force-dynamic";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Body = Record<string, any>;

class Reject extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const STAFF_ROLES: StaffRole[] = ["deputy_founder", "intake", "verification", "oversight"];

function audit(actor: Actor, action: string, target?: string) {
  const roleLabel = actor.role ? ROLE_META[actor.role].label : "مستخدم";
  return writeAudit({ name: actorName(actor), roleLabel }, action, target);
}

function requireRole(actor: Actor, ...roles: StaffRole[]) {
  if (!actor.role || !roles.includes(actor.role)) throw new Reject("غير مصرّح لك بهذا الإجراء", 403);
}

function normalizeTitle(s: string) {
  return s.replace(/\s+/g, " ").trim();
}

async function submit(actor: Actor, b: Body) {
  if (actor.blocked) throw new Reject("تم إيقاف حسابك عن تقديم الطلبات. تواصل مع الإدارة.", 403);
  const title = str(b.title, 90);
  const details = str(b.details, 3000);
  const category = str(b.category, 30) as CategoryId;
  const governorate = str(b.governorate, 40);
  const otherCategory = str(b.otherCategory, 60);
  const applicantType = (["self", "representative", "organization"].includes(b.applicantType)
    ? b.applicantType
    : "self") as ApplicantType;
  const expectedDocuments = Number(b.expectedDocuments) || 0;
  const exemptionReason = str(b.exemptionReason, 400);

  if (title.length < 5) throw new Reject("أدخل عنواناً واضحاً للطلب.");
  if (!CATEGORIES.some((c) => c.id === category)) throw new Reject("اختر نوع المساعدة.");
  if (category === "other" && otherCategory.length < 3) throw new Reject("اكتب نوع المساعدة المطلوبة.");
  const activeGovs = await loadEnabledGovernorates();
  if (!activeGovs.includes(governorate)) throw new Reject("التقديم متاح حالياً للمحافظات المفعّلة فقط.");
  if (details.length < 30) throw new Reject("اشرح حالتك بما لا يقل عن ٣٠ حرفاً.");
  if (applicantType !== "self") {
    if (str(b.representativeName, 80).length < 3) throw new Reject("أدخل اسم الممثل أو الجهة.");
    if (str(b.relationOrAuthority, 120).length < 3) throw new Reject("وضّح صلتك بالمستفيد أو سند التفويض.");
  }
  if (expectedDocuments < 1 && exemptionReason.length < 15) {
    throw new Reject("أرفق مستنداً واحداً على الأقل، أو اكتب سبباً واضحاً لطلب الاستثناء من المستندات.");
  }

  const all = await loadAllRequests();
  const mine = all.filter((r) => r.ownerUid === actor.uid);
  if (mine.some((r) => OPEN_STATUSES.includes(r.status))) {
    throw new Reject("لديك طلب قيد المعالجة. لا يمكن تقديم طلب جديد قبل انتهائه.");
  }
  if (mine.some((r) => normalizeTitle(r.title) === normalizeTitle(title))) {
    throw new Reject("سبق أن قدمت طلباً بنفس العنوان.");
  }

  const now = new Date().toISOString();
  const id = `REQ-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;
  const request: HelpRequest = {
    id,
    ownerUid: actor.uid,
    ownerName: actor.username,
    title,
    category,
    otherCategory: category === "other" ? otherCategory : undefined,
    governorate,
    summary: details.length > 140 ? `${details.slice(0, 137)}...` : details,
    details,
    consentPublic: b.consentPublic === true,
    documents: [],
    exemptionReason: expectedDocuments < 1 ? exemptionReason : undefined,
    exemptionBy: expectedDocuments < 1 ? "مقدّم الطلب" : undefined,
    applicantType,
    representativeName: applicantType !== "self" ? str(b.representativeName, 80) : undefined,
    relationOrAuthority: applicantType !== "self" ? str(b.relationOrAuthority, 120) : undefined,
    hasPiAccount: b.hasPiAccount !== false,
    status: "new",
    createdAt: now,
    updatedAt: now,
    history: [{ status: "new", at: now, by: "مقدّم الطلب", note: "تم استلام الطلب" }],
  };
  await saveRequest(request);
  await audit(actor, "تقديم طلب مساعدة", id);
  return { id };
}

async function transition(actor: Actor, b: Body) {
  requireRole(actor, "founder", "deputy_founder", "intake", "verification");
  if (!actor.staff?.permissions.changeStatus) throw new Reject("لا تملك صلاحية تغيير حالة الطلبات.", 403);
  const request = await loadRequest(str(b.id, 40));
  if (!request) throw new Reject("الطلب غير موجود.", 404);
  const to = b.to as RequestStatus;
  const role = actor.role as StaffRole;
  if (!ROLE_SCOPE[role].includes(request.status)) throw new Reject("الطلب خارج نطاق صلاحياتك.", 403);
  if (!allowedTransitions(role, request.status).includes(to)) throw new Reject("هذا الانتقال غير مسموح لدورك.", 403);

  const note = str(b.note, 600);
  if (TRANSITION_NOTE_REQUIRED.includes(to) && note.length < 5) {
    throw new Reject("اكتب سبباً واضحاً لهذا القرار.");
  }

  const needsDocuments = to === "under_review" || to === "verification";
  if (needsDocuments && request.documents.length === 0 && !request.exemptionReason) {
    const exemption = str(b.exemptionReason, 400);
    if (exemption.length < 10) {
      throw new Reject("المستندات المطلوبة شرط للمراجعة. أرفقها، أو وثّق سبب الاستثناء قبل المتابعة.");
    }
    request.exemptionReason = exemption;
    request.exemptionBy = actorName(actor);
    await audit(actor, "توثيق استثناء من المستندات", request.id);
  }

  const now = new Date().toISOString();
  request.status = to;
  request.updatedAt = now;
  request.history.push({ status: to, at: now, by: actorName(actor), note: note || undefined });
  await saveRequest(request);
  await audit(actor, `تغيير حالة الطلب إلى «${to}»`, request.id);
  return {};
}

async function setArchived(actor: Actor, b: Body) {
  requireRole(actor, "founder", "deputy_founder");
  const request = await loadRequest(str(b.id, 40));
  if (!request) throw new Reject("الطلب غير موجود.", 404);
  request.archived = b.archived === true;
  request.updatedAt = new Date().toISOString();
  await saveRequest(request);
  await audit(actor, request.archived ? "نقل طلب إلى الأرشيف" : "استعادة طلب من الأرشيف", request.id);
  return {};
}

function cleanPermissions(p: any, role: StaffRole): StaffPermissions {
  const base = defaultPermissions(role);
  return {
    viewDocuments: typeof p?.viewDocuments === "boolean" ? p.viewDocuments : base.viewDocuments,
    changeStatus: typeof p?.changeStatus === "boolean" ? p.changeStatus : base.changeStatus,
    exportReports: typeof p?.exportReports === "boolean" ? p.exportReports : base.exportReports,
  };
}
async function addStaff(actor: Actor, b: Body) {
  requireRole(actor, "founder", "deputy_founder");
  const name = str(b.name, 60);
  const piUsername = str(b.piUsername, 60).replace(/^@/, "");
  const role = b.role as StaffRole;
  if (name.length < 3) throw new Reject("أدخل اسم المشرف.");
  if (piUsername.length < 2) throw new Reject("أدخل اسم مستخدم Pi الصحيح للمشرف.");
  if (!STAFF_ROLES.includes(role)) throw new Reject("اختر دوراً صحيحاً.");
  if (piUsername.toLowerCase() === founderUsername()) throw new Reject("هذا الحساب هو حساب المؤسس.");
  const sql = await db();
  const exists = (await sql`
    SELECT 1 FROM pb_staff WHERE lower(pi_username) = ${piUsername.toLowerCase()} AND deleted_at IS NULL
  `) as unknown[];
  if (exists.length > 0) throw new Reject("هذا المستخدم مسجّل كمشرف بالفعل.");
  const registeredUser = (await sql`
    SELECT 1 FROM pb_users WHERE lower(username) = ${piUsername.toLowerCase()}
  `) as unknown[];
  if (registeredUser.length === 0) {
    throw new Reject("هذا الحساب غير مسجل في التطبيق بعد. اطلب من المشرف فتح التطبيق أولاً بحسابه في Pi.");
  }

  const id = newId("staff");
  await sql`INSERT INTO pb_staff (id, pi_username, name, role, permissions)
    VALUES (${id}, ${piUsername}, ${name}, ${role}, ${JSON.stringify(cleanPermissions(b.permissions, role))}::jsonb)`;
  await audit(actor, `إنشاء حساب مشرف (${ROLE_META[role].label})`, name);
  return { id };
}

async function updateStaff(actor: Actor, b: Body) {
  requireRole(actor, "founder", "deputy_founder");
  const sql = await db();
  const rows = (await sql`SELECT * FROM pb_staff WHERE id = ${str(b.id, 40)} AND deleted_at IS NULL`) as any[];
  if (!rows[0]) throw new Reject("حساب المشرف غير موجود.", 404);
  const role = (STAFF_ROLES.includes(b.role) ? b.role : rows[0].role) as StaffRole;
  const active = typeof b.active === "boolean" ? b.active : rows[0].active;
  const permissions = cleanPermissions({ ...rows[0].permissions, ...(b.permissions ?? {}) }, role);
  await sql`UPDATE pb_staff SET role = ${role}, active = ${active},
    permissions = ${JSON.stringify(permissions)}::jsonb WHERE id = ${rows[0].id}`;
  await audit(actor, "تعديل صلاحيات مشرف", rows[0].name);
  return {};
}

async function deleteStaff(actor: Actor, b: Body) {
  requireRole(actor, "founder", "deputy_founder");
  const sql = await db();
  const rows = (await sql`SELECT * FROM pb_staff WHERE id = ${str(b.id, 40)} AND deleted_at IS NULL`) as any[];
  if (!rows[0]) throw new Reject("حساب المشرف غير موجود.", 404);
  await sql`UPDATE pb_staff SET deleted_at = now(), active = false WHERE id = ${rows[0].id}`;
  await audit(actor, "حذف حساب مشرف (سجل إجراءاته محفوظ)", rows[0].name);
  return {};
}

async function setUserBlocked(actor: Actor, b: Body) {
  requireRole(actor, "founder", "deputy_founder");
  const sql = await db();
  const uid = str(b.uid, 80);
  const rows = (await sql`SELECT username FROM pb_users WHERE uid = ${uid}`) as any[];
  if (!rows[0]) throw new Reject("المستخدم غير موجود.", 404);
  if (rows[0].username.toLowerCase() === founderUsername()) throw new Reject("لا يمكن إيقاف حساب المؤسس.");
  await sql`UPDATE pb_users SET blocked = ${b.blocked === true} WHERE uid = ${uid}`;
  await audit(actor, b.blocked === true ? "إيقاف مستخدم عن تقديم الطلبات" : "إعادة تفعيل مستخدم", rows[0].username);
  return {};
}

async function setGovernorates(actor: Actor, b: Body) {
  requireRole(actor, "founder", "deputy_founder");
  const list = Array.isArray(b.governorates)
    ? b.governorates.filter((g: unknown): g is string => typeof g === "string" && GOVERNORATES.includes(g))
    : [];
  if (list.length === 0) throw new Reject("يجب الإبقاء على محافظة واحدة مفعّلة على الأقل.");
  const sql = await db();
  await sql`
    INSERT INTO pb_settings (key, value) VALUES ('enabled_governorates', ${JSON.stringify(list)}::jsonb)
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
  `;
  await audit(actor, "تحديث المحافظات المفعّلة", list.join("، "));
  return {};
}

async function createBackup(actor: Actor) {
  requireRole(actor, "founder", "deputy_founder");
  const sql = await db();
  const requests = (await sql`SELECT id, owner_uid, status, archived, data, created_at, updated_at FROM pb_requests`) as any[];
  const documents = (await sql`SELECT * FROM pb_documents`) as any[];
  const staff = (await sql`SELECT * FROM pb_staff`) as any[];
  const id = newId("bkp");
  await sql`INSERT INTO pb_backups (id, by, request_count, doc_count, payload)
    VALUES (${id}, ${actorName(actor)}, ${requests.length}, ${documents.length},
      ${JSON.stringify({ requests, documents, staff })}::jsonb)`;
  await sql`DELETE FROM pb_backups WHERE id NOT IN (
    SELECT id FROM pb_backups ORDER BY at DESC LIMIT ${BACKUP_LIMIT})`;
  await audit(actor, "إنشاء نسخة احتياطية (طلبات ومرفقات وحسابات)", id);
  return { id };
}

async function restoreBackup(actor: Actor, b: Body) {
  requireRole(actor, "founder", "deputy_founder");
  if (b.confirm !== true) throw new Reject("يلزم تأكيد الاستعادة.");
  const sql = await db();
  const rows = (await sql`SELECT payload FROM pb_backups WHERE id = ${str(b.id, 40)}`) as any[];
  if (!rows[0]) throw new Reject("النسخة غير موجودة.", 404);
  const { requests, documents, staff } = rows[0].payload as { requests: any[]; documents: any[]; staff: any[] };
  await createBackup(actor);
  const queries: any[] = [sql`DELETE FROM pb_requests`, sql`DELETE FROM pb_documents`, sql`DELETE FROM pb_staff`];
  for (const r of requests) {
    queries.push(sql`INSERT INTO pb_requests (id, owner_uid, status, archived, data, created_at, updated_at)
      VALUES (${r.id}, ${r.owner_uid}, ${r.status}, ${r.archived}, ${JSON.stringify(r.data)}::jsonb, ${r.created_at}, ${r.updated_at})`);
  }
  for (const d of documents) {
    queries.push(sql`INSERT INTO pb_documents (id, request_id, owner_uid, name, mime, size, content, created_at)
      VALUES (${d.id}, ${d.request_id}, ${d.owner_uid}, ${d.name}, ${d.mime}, ${d.size}, ${d.content}, ${d.created_at})`);
  }
  for (const s of staff) {
    queries.push(sql`INSERT INTO pb_staff (id, pi_username, name, role, active, permissions, created_at, deleted_at)
      VALUES (${s.id}, ${s.pi_username}, ${s.name}, ${s.role}, ${s.active}, ${JSON.stringify(s.permissions)}::jsonb, ${s.created_at}, ${s.deleted_at})`);
  }
  await sql.transaction(queries);
  await audit(actor, "استعادة نسخة احتياطية (سجل الإجراءات لم يتأثر)", str(b.id, 40));
  return {};
}

async function markSeen(actor: Actor) {
  const sql = await db();
  await sql`UPDATE pb_users SET seen_at = now() WHERE uid = ${actor.uid}`;
  return {};
}

async function contact(actor: Actor, b: Body) {
  const subject = str(b.subject, 80);
  const message = str(b.message, 2000);
  if (subject.length < 3) throw new Reject("اكتب موضوع الرسالة.");
  if (message.length < 10) throw new Reject("اكتب رسالة لا تقل عن ١٠ أحرف.");
  const sql = await db();
  const recent = (await sql`
    SELECT count(*)::int AS n FROM pb_messages WHERE uid = ${actor.uid} AND at > now() - interval '1 day'
  `) as { n: number }[];
  if (recent[0].n >= 5) throw new Reject("بلغت الحد اليومي للرسائل. حاول غداً.");
  await sql`INSERT INTO pb_messages (id, uid, username, subject, message)
    VALUES (${newId("msg")}, ${actor.uid}, ${actor.username}, ${subject}, ${message})`;
  return {};
}

async function handleMessage(actor: Actor, b: Body) {
  requireRole(actor, "founder", "deputy_founder");
  const sql = await db();
  await sql`UPDATE pb_messages SET handled = ${b.handled === true} WHERE id = ${str(b.id, 40)}`;
  return {};
}

async function logExport(actor: Actor, b: Body) {
  if (!actor.staff?.permissions.exportReports) throw new Reject("لا تملك صلاحية تصدير التقارير.", 403);
  await audit(actor, str(b.action, 120) || "تصدير تقرير", str(b.target, 80) || undefined);
  return {};
}

export async function POST(req: Request) {
  if (!dbConfigured()) return NextResponse.json({ error: "الخدمة المركزية غير مفعّلة بعد." }, { status: 503 });
  try {
    const actor = await resolveActor(req);
    if (!actor) return NextResponse.json({ error: "تعذّر التحقق من هويتك عبر Pi." }, { status: 401 });
    const body = (await req.json()) as Body;
    const handlers: Record<string, (a: Actor, b: Body) => Promise<unknown>> = {
      submit,
      transition,
      setArchived,
      addStaff,
      updateStaff,
      deleteStaff,
      setUserBlocked,
      setGovernorates,
      createBackup: (a) => createBackup(a),
      restoreBackup,
      markSeen: (a) => markSeen(a),
      contact,
      handleMessage,
      logExport,
    };
    const handler = handlers[str(body.type, 30)];
    if (!handler) return NextResponse.json({ error: "إجراء غير معروف." }, { status: 400 });
    const result = await handler(actor, body);
    return NextResponse.json({ ok: true, ...(result as object) });
  } catch (error) {
    if (error instanceof Reject) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("[platform] action failed", error);
    return NextResponse.json({ error: "حدث خطأ غير متوقع. حاول مرة أخرى." }, { status: 500 });
  }
}
