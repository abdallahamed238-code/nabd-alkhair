"use client";

import Link from "next/link";
import { ChevronLeft, FilePlus2, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/platform/status-badge";
import { usePlatform } from "@/contexts/platform-context";
import { formatDate } from "@/lib/format";
import { requestCategoryLabel } from "@/lib/platform-config";

export function MyRequestsList() {
  const { myRequests, ready } = usePlatform();

  if (!ready) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  if (myRequests.length === 0) {
    return (
      <Empty className="rounded-xl border bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Inbox />
          </EmptyMedia>
          <EmptyTitle>لا توجد طلبات بعد</EmptyTitle>
          <EmptyDescription>عند تقديم طلب مساعدة ستتابع مراحله من هنا.</EmptyDescription>
        </EmptyHeader>
        <Button asChild>
          <Link href="/apply">
            <FilePlus2 className="size-4" aria-hidden="true" />
            تقديم طلب مساعدة
          </Link>
        </Button>
      </Empty>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {myRequests.map((req) => (
        <li key={req.id}>
          <Link
            href={`/my-requests/${req.id}`}
            className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4 transition-shadow hover:shadow-md"
          >
            <div className="flex min-w-0 flex-col gap-1.5">
              <StatusBadge status={req.status} className="w-fit" />
              <h2 className="truncate font-bold">{req.title}</h2>
              <p className="text-xs text-muted-foreground">
                {requestCategoryLabel(req)} · {req.governorate} · {formatDate(req.createdAt)}
              </p>
            </div>
            <ChevronLeft className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
