"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AuditLogView } from "@/components/admin/audit-log-view";
import { ReportsView } from "@/components/reports/reports-view";
import { usePlatform } from "@/contexts/platform-context";
import { OPEN_STATUSES } from "@/lib/platform-config";
import type { StaffAccount } from "@/lib/types";

const STALE_DAYS = 7;

export function OversightPanel({ actor }: { actor: StaffAccount }) {
  const { requests, summary, logExport } = usePlatform();

  const stale = useMemo(() => {
    const limit = Date.now() - STALE_DAYS * 24 * 60 * 60 * 1000;
    return requests.filter(
      (r) => OPEN_STATUSES.includes(r.status) && new Date(r.updatedAt).getTime() < limit,
    ).length;
  }, [requests]);

  const withoutNote = requests.filter(
    (r) => r.status === "rejected" && !r.history[r.history.length - 1]?.note,
  ).length;

  function exportCsv() {
    const rows = [
      ["المؤشر", "القيمة"],
      ["إجمالي الطلبات", String(summary.total)],
      ["قيد المعالجة", String(summary.open)],
      ["معتمدة", String(summary.approved)],
      ["مرفوضة", String(summary.rejected)],
      ...summary.byStatus.map((s) => [`مرحلة: ${s.label}`, String(s.count)]),
      ...summary.byCategory.map((c) => [`نوع: ${c.category}`, String(c.count)]),
      ...summary.byGovernorate.map((g) => [`محافظة: ${g.governorate}`, String(g.count)]),
    ];
    const csv = `\uFEFF${rows.map((r) => r.join(",")).join("\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "nabd-alkhair-report.csv";
    link.click();
    URL.revokeObjectURL(url);
    void logExport("تصدير تقرير مجمّع");
    toast.success("تم تجهيز التقرير");
  }

  const checks = [
    { label: `طلبات مفتوحة منذ أكثر من ${STALE_DAYS} أيام`, value: stale, bad: stale > 0 },
    { label: "قرارات رفض بلا ملاحظة", value: withoutNote, bad: withoutNote > 0 },
  ];

  return (
    <Tabs defaultValue="compliance" dir="rtl" className="flex flex-col gap-4">
      <TabsList className="w-full">
        <TabsTrigger value="compliance">الالتزام</TabsTrigger>
        <TabsTrigger value="reports">التقارير</TabsTrigger>
        <TabsTrigger value="audit">السجل</TabsTrigger>
      </TabsList>

      <TabsContent value="compliance" className="flex flex-col gap-3">
        <p className="text-sm leading-relaxed text-muted-foreground">
          مؤشرات مجمّعة دون بيانات شخصية. لا يملك مشرف الرقابة صلاحية تغيير الحالات أو الصرف.
        </p>
        <ul className="flex flex-col gap-2">
          {checks.map((c) => (
            <li
              key={c.label}
              className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4"
            >
              <span className="text-sm">{c.label}</span>
              <span
                className={
                  c.bad
                    ? "rounded-full bg-destructive/10 px-3 py-1 text-sm font-bold text-destructive"
                    : "rounded-full bg-secondary px-3 py-1 text-sm font-bold text-primary"
                }
              >
                {c.value}
              </span>
            </li>
          ))}
        </ul>
      </TabsContent>

      <TabsContent value="reports" className="flex flex-col gap-4">
        {actor.permissions.exportReports && (
          <Button variant="outline" className="w-fit" onClick={exportCsv}>
            <Download className="size-4" aria-hidden="true" />
            تصدير التقرير
          </Button>
        )}
        <ReportsView />
      </TabsContent>

      <TabsContent value="audit">
        <AuditLogView />
      </TabsContent>
    </Tabs>
  );
}
