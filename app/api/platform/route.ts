export const runtime = 'edge';
import { NextResponse } from "next/server";
import { resolveActor } from "@/lib/server/auth";
import { dbConfigured, founderUsername } from "@/lib/server/db";
import { buildState } from "@/lib/server/state";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!dbConfigured()) {
    return NextResponse.json({ status: "unconfigured" }, { status: 503 });
  }
  try {
    const actor = await resolveActor(req);
    if (!actor) return NextResponse.json({ status: "unauthorized" }, { status: 401 });
    const state = await buildState(actor);
    return NextResponse.json({
      status: "ok",
      founderConfigured: Boolean(founderUsername()),
      ...state,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[platform] state failed", msg);
    return NextResponse.json(
      { status: "error", error: `خطأ السيرفر: ${msg}` },
      { status: 500 },
    );
  }
}
