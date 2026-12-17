"use client";

import { useMemo, useState } from "react";
import { Lock, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { usePlatform } from "@/contexts/platform-context";
import { formatDateTime } from "@/lib/format";

export function AuditLogView() {
  const { audit } = usePlatform();
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    const q = query.trim();
    if (!q) return audit;
    return audit.filter((a) => `${a.actor} ${a.role} ${a.action} ${a.target ?? ""}`.includes(q));
  }, [audit, query]);

  return (
    <div className="flex flex-col gap-4">
      <p className="flex items-start gap-2 rounded-lg bg-secondary p-3 text-sm leading-relaxed text-secondary-foreground">
        <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        السجل للقراءة فقط: لا يمكن لأي مشرف تعديله أو حذف أي إجراء منه.
      </p>
      <div className="relative">
        <Search
          className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث في السجل بالاسم أو الإجراء"
          aria-label="بحث في سجل الإجراءات"
          className="bg-card ps-9"
        />
      </div>
      {items.length === 0 ? (
        <p className="rounded-xl border bg-card p-6 text-center text-sm text-muted-foreground">
          لا توجد إجراءات مطابقة.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {items.map((entry) => (
            <li key={entry.id} className="flex flex-col gap-1 rounded-xl border bg-card p-3">
              <p className="text-sm font-medium">{entry.action}</p>
              <p className="text-xs text-muted-foreground">
                {entry.actor} · {entry.role}
                {entry.target ? ` · ${entry.target}` : ""}
              </p>
              <time dateTime={entry.at} className="text-xs text-muted-foreground">
                {formatDateTime(entry.at)}
              </time>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
