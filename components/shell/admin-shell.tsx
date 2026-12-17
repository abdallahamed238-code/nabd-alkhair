"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { usePlatform } from "@/contexts/platform-context";
import { ROLE_META, canOpenPanel } from "@/lib/platform-config";
import type { StaffRole } from "@/lib/types";
import { cn } from "@/lib/utils";

const PANELS: StaffRole[] = ["founder", "intake", "verification", "oversight"];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { role, actor } = usePlatform();
  const panels = role ? PANELS.filter((p) => canOpenPanel(role, p)) : [];

  return (
    <div className="flex min-h-dvh flex-col bg-muted/40">
      <header className="border-b-4 border-accent bg-admin text-admin-foreground">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col leading-tight">
              <span className="truncate font-bold">لوحة إدارة نبض الخير</span>
              <span className="truncate text-xs text-admin-foreground/70">
                {actor && role ? `${actor.name} · ${ROLE_META[role].label}` : "للمشرفين المعتمدين فقط"}
              </span>
            </div>
          </div>
          <Link
            href="/"
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-admin-foreground/10 px-3 py-2 text-xs font-medium hover:bg-admin-foreground/20"
          >
            الموقع العام
            <ArrowRight className="size-4 rotate-180" aria-hidden="true" />
          </Link>
        </div>

        {panels.length > 1 && (
          <nav aria-label="لوحات الإدارة" className="mx-auto max-w-5xl overflow-x-auto px-4">
            <ul className="flex gap-1">
              {panels.map((panel) => {
                const active = pathname.startsWith(ROLE_META[panel].href);
                return (
                  <li key={panel}>
                    <Link
                      href={ROLE_META[panel].href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block whitespace-nowrap rounded-t-lg px-4 py-2.5 text-sm font-medium",
                        active
                          ? "bg-muted text-foreground"
                          : "text-admin-foreground/75 hover:bg-admin-foreground/10",
                      )}
                    >
                      {ROLE_META[panel].label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
