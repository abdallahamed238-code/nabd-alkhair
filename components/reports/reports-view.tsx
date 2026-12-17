"use client";

import { ShieldCheck } from "lucide-react";
import { ConnectionNotice } from "@/components/platform/connection-notice";
import { usePlatform } from "@/contexts/platform-context";

function Bar({ label, count, max }: { label: string; count: number; max: number }) {
  const width = max === 0 ? 0 : Math.max(4, Math.round((count / max) * 100));
  return (
    <li className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="font-bold tabular-nums">{count}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div className="h-full rounded-full bg-primary" style={{ width: `${width}%` }} />
      </div>
    </li>
  );
}

export function ReportsView() {
  const { summary, connection } = usePlatform();

  const kpis = [
    { label: "إجمالي الطلبات", value: summary.total },
    { label: "قيد المعالجة", value: summary.open },
    { label: "معتمدة", value: summary.approved },
    { label: "مرفوضة", value: summary.rejected },
  ];

  if (connection !== "ok") return <ConnectionNotice />;

  const maxStatus = Math.max(0, ...summary.byStatus.map((s) => s.count));
  const maxCategory = Math.max(0, ...summary.byCategory.map((c) => c.count));
  const maxGov = Math.max(0, ...summary.byGovernorate.map((g) => g.count));

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="flex flex-col gap-1 rounded-xl border bg-card p-4">
            <dt className="text-sm text-muted-foreground">{k.label}</dt>
            <dd className="text-3xl font-bold tabular-nums text-primary">{k.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
          <h2 className="font-bold">الطلبات حسب المرحلة</h2>
          <ul className="flex flex-col gap-3">
            {summary.byStatus.map((s) => (
              <Bar key={s.status} label={s.label} count={s.count} max={maxStatus} />
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
          <h2 className="font-bold">الطلبات حسب نوع المساعدة</h2>
          <ul className="flex flex-col gap-3">
            {summary.byCategory.map((c) => (
              <Bar key={c.category} label={c.category} count={c.count} max={maxCategory} />
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
          <h2 className="font-bold">أكثر المحافظات طلباً</h2>
          <ul className="flex flex-col gap-3">
            {summary.byGovernorate.map((g) => (
              <Bar key={g.governorate} label={g.governorate} count={g.count} max={maxGov} />
            ))}
          </ul>
        </section>
        <section className="flex flex-col justify-between gap-3 rounded-xl border bg-card p-5">
          <h2 className="font-bold">الحالات المنشورة</h2>
          <p className="text-4xl font-bold tabular-nums text-primary">{summary.published}</p>
          <p className="text-sm text-muted-foreground">
            حالة معتمدة نُشر ملخصها العام بموافقة أصحابها.
          </p>
        </section>
      </div>

      <p className="flex items-start gap-2 rounded-lg bg-secondary p-3 text-sm leading-relaxed text-secondary-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        مؤشرات مجمّعة فقط محسوبة مباشرة من الطلبات المسجّلة في قاعدة البيانات: لا تتضمن أي أسماء أو
        تفاصيل أو مستندات شخصية، ولا تحتوي على أرقام مُدخلة يدوياً.
      </p>
    </div>
  );
}
