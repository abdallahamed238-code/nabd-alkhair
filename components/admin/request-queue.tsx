"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, Inbox, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { StatusBadge } from "@/components/platform/status-badge";
import { RequestReview } from "@/components/admin/request-review";
import { usePlatform } from "@/contexts/platform-context";
import { formatDate } from "@/lib/format";
import { ROLE_SCOPE, STATUS_META, requestCategoryLabel } from "@/lib/platform-config";
import type { StaffAccount } from "@/lib/types";

export function RequestQueue({ actor }: { actor: StaffAccount }) {
  const { requests } = usePlatform();
  const scope = ROLE_SCOPE[actor.role];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const items = useMemo(() => {
    const q = query.trim();
    return requests
      .filter(
        (r) =>
          !r.archived &&
          scope.includes(r.status) &&
          (status === "all" || r.status === status) &&
          (q === "" || `${r.id} ${r.title} ${requestCategoryLabel(r)} ${r.governorate}`.includes(q)),
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [requests, scope, query, status]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث برقم الطلب أو العنوان"
            aria-label="بحث في الطلبات"
            className="bg-card ps-9"
          />
        </div>
        {scope.length > 1 && (
          <Select dir="rtl" value={status} onValueChange={setStatus}>
            <SelectTrigger aria-label="تصفية حسب المرحلة" className="w-full bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل المراحل</SelectItem>
              {scope.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_META[s].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {items.length} طلب ضمن اختصاصك
      </p>

      {items.length === 0 ? (
        <Empty className="rounded-xl border bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Inbox />
            </EmptyMedia>
            <EmptyTitle>لا توجد طلبات</EmptyTitle>
            <EmptyDescription>لا توجد طلبات مطابقة في نطاق اختصاصك حالياً.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => setOpenId(r.id)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border bg-card p-4 text-start transition-shadow hover:shadow-md"
              >
                <span className="flex min-w-0 flex-col gap-1.5">
                  <StatusBadge status={r.status} className="w-fit" />
                  <span className="truncate font-bold">{r.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {r.id} · {requestCategoryLabel(r)} · {r.governorate} · {formatDate(r.updatedAt)}
                  </span>
                </span>
                <ChevronLeft className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <RequestReview requestId={openId} actor={actor} onClose={() => setOpenId(null)} />
    </div>
  );
}
