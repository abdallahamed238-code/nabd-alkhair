"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { ConnectionNotice } from "@/components/platform/connection-notice";
import { usePlatform } from "@/contexts/platform-context";
import { ROLE_META, canOpenPanel } from "@/lib/platform-config";
import type { StaffAccount, StaffRole } from "@/lib/types";

export function PanelGuard({
  panel,
  children,
}: {
  panel: StaffRole;
  children: (actor: StaffAccount) => ReactNode;
}) {
  const { ready, connection, actor, role } = usePlatform();

  if (connection === "loading") {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="size-6" />
      </div>
    );
  }

  if (!ready) return <ConnectionNotice />;

  if (!actor || !role) {
    return (
      <Empty className="rounded-xl border bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ShieldAlert />
          </EmptyMedia>
          <EmptyTitle>هذه المنطقة للإدارة فقط</EmptyTitle>
          <EmptyDescription>
            حسابك على Pi غير مسجّل كمشرف. يُنشئ المؤسس وحده حسابات المشرفين.
          </EmptyDescription>
        </EmptyHeader>
        <Button asChild variant="outline">
          <Link href="/">العودة للرئيسية</Link>
        </Button>
      </Empty>
    );
  }

  if (!canOpenPanel(role, panel)) {
    return (
      <Empty className="rounded-xl border bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ShieldAlert />
          </EmptyMedia>
          <EmptyTitle>خارج نطاق صلاحياتك</EmptyTitle>
          <EmptyDescription>
            لوحة «{ROLE_META[panel].label}» ليست ضمن اختصاص دورك، والخادم لا يرسل لك بياناتها.
          </EmptyDescription>
        </EmptyHeader>
        <Button asChild variant="outline">
          <Link href={ROLE_META[role].href}>العودة إلى لوحتي</Link>
        </Button>
      </Empty>
    );
  }

  return <>{children(actor)}</>;
}
