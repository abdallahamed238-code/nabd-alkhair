"use client";

import { toast } from "sonner";
import { Archive, ArchiveRestore } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/platform/status-badge";
import { usePlatform } from "@/contexts/platform-context";
import { formatDate } from "@/lib/format";
import type { HelpRequest } from "@/lib/types";

function Row({
  request,
  archived,
  onToggle,
}: {
  request: HelpRequest;
  archived: boolean;
  onToggle: () => void;
}) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3">
      <div className="flex min-w-0 flex-col gap-1.5">
        <StatusBadge status={request.status} className="w-fit" />
        <p className="truncate text-sm font-medium">{request.title}</p>
        <p className="text-xs text-muted-foreground">
          {request.id} · {formatDate(request.updatedAt)}
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={onToggle}>
        {archived ? (
          <ArchiveRestore className="size-4" aria-hidden="true" />
        ) : (
          <Archive className="size-4" aria-hidden="true" />
        )}
        {archived ? "استعادة" : "أرشفة"}
      </Button>
    </li>
  );
}

export function ArchiveManager() {
  const { requests, setArchived } = usePlatform();

  const finished = requests.filter(
    (r) => !r.archived && (r.status === "approved" || r.status === "rejected"),
  );
  const archived = requests.filter((r) => r.archived);

  async function toggle(id: string, value: boolean) {
    const result = await setArchived(id, value);
    if (result.ok) toast.success(value ? "نُقل الطلب إلى الأرشيف" : "استُعيد الطلب من الأرشيف");
    else toast.error(result.error);
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h3 className="font-bold">طلبات منتهية جاهزة للأرشفة ({finished.length})</h3>
        {finished.length === 0 ? (
          <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
            لا توجد طلبات منتهية حالياً.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {finished.map((r) => (
              <Row key={r.id} request={r} archived={false} onToggle={() => toggle(r.id, true)} />
            ))}
          </ul>
        )}
      </section>
      <section className="flex flex-col gap-3">
        <h3 className="font-bold">الأرشيف ({archived.length})</h3>
        {archived.length === 0 ? (
          <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
            الأرشيف فارغ.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {archived.map((r) => (
              <Row key={r.id} request={r} archived onToggle={() => toggle(r.id, false)} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
