"use client";

import { useState } from "react";
import { toast } from "sonner";
import { DatabaseBackup, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePlatform } from "@/contexts/platform-context";
import { formatDateTime } from "@/lib/format";

export function BackupManager() {
  const { backups, createBackup, restoreBackup } = usePlatform();
  const [busy, setBusy] = useState<string | null>(null);

  async function create() {
    setBusy("create");
    const result = await createBackup();
    setBusy(null);
    if (result.ok) toast.success("تم إنشاء نسخة احتياطية");
    else toast.error(result.error);
  }

  async function restore(id: string) {
    if (!window.confirm("ستحل هذه النسخة محل الطلبات والمرفقات والحسابات الحالية (تُحفظ نسخة من الوضع الحالي قبل ذلك). هل تتابع؟")) return;
    setBusy(id);
    const result = await restoreBackup(id);
    setBusy(null);
    if (result.ok) toast.success("تمت استعادة النسخة الاحتياطية");
    else toast.error(result.error);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <h3 className="flex items-center gap-2 font-bold">
          <DatabaseBackup className="size-4 text-primary" aria-hidden="true" />
          النسخ الاحتياطي
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          تحفظ النسخة الطلبات والمرفقات وحسابات المشرفين، ويُحتفظ بآخر خمس نسخ. سجل الإجراءات لا يتأثر بالاستعادة.
        </p>
        <Button className="w-fit" onClick={create} disabled={busy !== null}>
          {busy === "create" && <Spinner />}
          إنشاء نسخة الآن
        </Button>
      </div>

      {backups.length === 0 ? (
        <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
          لا توجد نسخ احتياطية بعد.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {backups.map((b) => (
            <li key={b.id} className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3">
              <div className="flex flex-col gap-0.5">
                <time dateTime={b.at} className="text-sm font-medium">
                  {formatDateTime(b.at)}
                </time>
                <p className="text-xs text-muted-foreground">
                  {b.requestCount} طلب · {b.documentCount} مرفق · أنشأها {b.by}
                </p>
              </div>
              <Button variant="outline" size="sm" disabled={busy !== null} onClick={() => restore(b.id)}>
                {busy === b.id ? <Spinner /> : <History className="size-4" aria-hidden="true" />}
                استعادة
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
