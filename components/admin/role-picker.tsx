"use client";

import Link from "next/link";
import { ChevronLeft, Crown, Eye, FileSearch, Inbox, ShieldAlert, UserCheck } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { ConnectionNotice } from "@/components/platform/connection-notice";
import { usePlatform } from "@/contexts/platform-context";
import { ROLE_META, canOpenPanel } from "@/lib/platform-config";
import type { StaffRole } from "@/lib/types";

const ROLE_ICONS: Record<StaffRole, typeof Crown> = {
  founder: Crown,
  deputy_founder: UserCheck,
  intake: Inbox,
  verification: FileSearch,
  oversight: Eye,
};

const ALL: StaffRole[] = ["founder", "intake", "verification", "oversight"];

export function RolePicker() {
  const { ready, connection, role, actor, founderConfigured } = usePlatform();

  if (connection === "loading") {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="size-6" />
      </div>
    );
  }
  if (!ready) return <ConnectionNotice />;

  if (!role || !actor) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-3 rounded-xl border bg-card p-5">
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <ShieldAlert className="size-5 text-destructive" aria-hidden="true" />
          حسابك غير مسجّل كمشرف
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          تُحدَّد صلاحيتك من هويتك على Pi وليس باختيارك. إن كنت مشرفاً فاطلب من المؤسس إضافة اسم مستخدم Pi الخاص بك.
        </p>
        {!founderConfigured && (
          <p className="rounded-lg bg-accent/20 p-3 text-sm leading-relaxed">
            لم يُحدَّد حساب المؤسس بعد في إعدادات المشروع، لذلك لا يوجد من يملك صلاحية الإدارة حالياً.
          </p>
        )}
        <Link href="/" className="text-sm font-medium text-primary underline">
          العودة للرئيسية
        </Link>
      </div>
    );
  }

  const displayName = role === "founder" ? "Mohamed Fathy" : actor.name;
  const panels = ALL.filter((p) => canOpenPanel(role, p));

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">مرحباً {displayName}</h1>
        <p dir="ltr" className="w-fit text-xs font-medium text-muted-foreground">
          @{actor.piUsername}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          دورك: {ROLE_META[role].label}. {role === "founder" || role === "deputy_founder" ? "يمكنك الانتقال بين جميع اللوحات." : "تظهر لك لوحتك فقط."} الصرف المالي من اختصاص المؤسس وحده، والتبرعات والصرف مغلقان حالياً.
        </p>
      </div>
      <ul className="flex flex-col gap-3">
        {panels.map((panel) => {
          const Icon = ROLE_ICONS[panel];
          return (
            <li key={panel}>
              <Link
                href={ROLE_META[panel].href}
                className="flex w-full items-center gap-3 rounded-xl border bg-card p-4 text-start transition-shadow hover:shadow-md"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-admin text-admin-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-bold">{ROLE_META[panel].label}</span>
                  {panel === "founder" && (
                    <span className="flex flex-col text-xs text-primary">
                      <span className="font-semibold">Mohamed Fathy</span>
                      <span dir="ltr" className="w-fit text-[11px] text-muted-foreground">
                        @mmmm5656
                      </span>
                    </span>
                  )}
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    {ROLE_META[panel].description}
                  </span>
                </span>
                <ChevronLeft className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}