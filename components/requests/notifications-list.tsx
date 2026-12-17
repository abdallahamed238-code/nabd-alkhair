"use client";

import Link from "next/link";
import { BellOff, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { StatusBadge } from "@/components/platform/status-badge";
import { usePlatform } from "@/contexts/platform-context";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export function NotificationsList() {
  const { notifications, unreadCount, markNotificationsRead } = usePlatform();

  if (notifications.length === 0) {
    return (
      <Empty className="rounded-xl border bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BellOff />
          </EmptyMedia>
          <EmptyTitle>لا توجد إشعارات</EmptyTitle>
          <EmptyDescription>ستظهر هنا تحديثات حالة طلباتك فور حدوثها.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {unreadCount > 0 ? `${unreadCount} إشعار جديد` : "لا توجد إشعارات جديدة"}
        </p>
        <Button
          variant="outline"
          size="sm"
          disabled={unreadCount === 0}
          onClick={markNotificationsRead}
        >
          <CheckCheck className="size-4" aria-hidden="true" />
          تعليم الكل كمقروء
        </Button>
      </div>
      <ul className="flex flex-col gap-3">
        {notifications.map((n) => (
          <li key={n.id}>
            <Link
              href={`/my-requests/${n.requestId}`}
              className={cn(
                "flex flex-col gap-2 rounded-xl border bg-card p-4 transition-shadow hover:shadow-md",
                n.unread && "border-accent bg-accent/10",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <StatusBadge status={n.status} />
                <time dateTime={n.at} className="text-xs text-muted-foreground">
                  {formatDateTime(n.at)}
                </time>
              </div>
              <p className="font-medium">{n.requestTitle}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{n.text}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
