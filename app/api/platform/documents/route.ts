export const runtime = 'edge';
import { NextResponse } from "next/server";
import {
  ALLOWED_DOCUMENT_TYPES,
  MAX_DOCUMENTS,
  MAX_DOCUMENT_BYTES,
  ROLE_META,
  ROLE_SCOPE,
  canSeePersonalData,
} from "@/lib/platform-config";
import { actorName, resolveActor } from "@/lib/server/auth";
import { db, dbConfigured, newId } from "@/lib/server/db";
import { loadRequest, saveRequest, writeAudit } from "@/lib/server/state";

export const dynamic = "force-dynamic";

function matchesSignature(mime: string, bytes: Uint8Array): boolean {
  const startsWith = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (mime === "application/pdf") return startsWith(0x25, 0x50, 0x44, 0x46);
  if (mime === "image/jpeg") return startsWith(0xff, 0xd8, 0xff);
  if (mime === "image/png") return startsWith(0x89, 0x50, 0x4e, 0x47);
  if (mime === "image/webp") return startsWith(0x52, 0x49, 0x46, 0x46);
  return false;
}

export async function POST(req: Request) {
  if (!dbConfigured()) return NextResponse.json({ error: "الخدمة المركزية غير مفعّلة بعد." }, { status: 503 });
  try {
    const actor = await resolveActor(req);
    if (!actor) return NextResponse.json({ error: "تعذّر التحقق من هويتك عبر Pi." }, { status: 401 });
    if (actor.blocked) return NextResponse.json({ error: "حسابك موقوف." }, { status: 403 });

    const form = await req.formData();
    const requestId = String(form.get("requestId") ?? "");
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "لم يصل أي ملف." }, { status: 400 });

    const request = await loadRequest(requestId);
    if (!request || request.ownerUid !== actor.uid) {
      return NextResponse.json({ error: "الطلب غير موجود." }, { status: 404 });
    }
    if (!["new", "needs_docs", "under_review"].includes(request.status)) {
      return NextResponse.json({ error: "لا يمكن إضافة مستندات في هذه المرحلة." }, { status: 400 });
    }
    if (request.documents.length >= MAX_DOCUMENTS) {
      return NextResponse.json({ error: `الحد الأقصى ${MAX_DOCUMENTS} مستندات.` }, { status: 400 });
    }
    if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "نوع الملف غير مسموح (PDF أو صور فقط)." }, { status: 400 });
    }
    if (file.size > MAX_DOCUMENT_BYTES) {
      return NextResponse.json({ error: "حجم الملف أكبر من المسموح (٣ م.ب)." }, { status: 400 });
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    if (!matchesSignature(file.type, buffer)) {
      return NextResponse.json({ error: "محتوى الملف لا يطابق نوعه." }, { status: 400 });
    }

    const name = (file.name || "مستند").slice(0, 120);
    const id = newId("doc");
    const sql = await db();
    await sql`INSERT INTO pb_documents (id, request_id, owner_uid, name, mime, size, content)
      VALUES (${id}, ${request.id}, ${actor.uid}, ${name}, ${file.type}, ${file.size}, ${Buffer.from(buffer).toString("base64")})`;

    request.documents.push({ id, name, size: file.size, mime: file.type });
    request.updatedAt = new Date().toISOString();
    await saveRequest(request);
    await writeAudit({ name: actor.username, roleLabel: "مقدّم الطلب" }, "إرفاق مستند", request.id);
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("[platform] upload failed", error);
    return NextResponse.json({ error: "تعذّر رفع الملف. حاول مرة أخرى." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  if (!dbConfigured()) return NextResponse.json({ error: "غير مفعّل" }, { status: 503 });
  try {
    const actor = await resolveActor(req);
    if (!actor) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
    const id = new URL(req.url).searchParams.get("id") ?? "";
    const sql = await db();
    const rows = (await sql`SELECT * FROM pb_documents WHERE id = ${id}`) as {
      request_id: string;
      owner_uid: string;
      name: string;
      mime: string;
      content: string;
    }[];
    const doc = rows[0];
    if (!doc) return NextResponse.json({ error: "المستند غير موجود" }, { status: 404 });

    const isOwner = doc.owner_uid === actor.uid;
    let allowed = isOwner;
    if (!allowed && actor.role && canSeePersonalData(actor.role) && actor.staff?.permissions.viewDocuments) {
      const request = await loadRequest(doc.request_id);
      allowed = actor.role === "founder" || Boolean(request && ROLE_SCOPE[actor.role].includes(request.status));
    }
    if (!allowed) return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });

    if (!isOwner && actor.role) {
      await writeAudit(
        { name: actorName(actor), roleLabel: ROLE_META[actor.role].label },
        "فتح مستند طلب",
        doc.request_id,
      );
    }

    return new Response(Buffer.from(doc.content, "base64"), {
      headers: {
        "Content-Type": doc.mime,
        "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(doc.name)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[platform] document failed", error);
    return NextResponse.json({ error: "خطأ" }, { status: 500 });
  }
}
