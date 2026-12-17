import { Lock, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const WALLET_STEPS = [
  { label: "استقبال التبرعات", state: "مغلق" },
  { label: "الصرف للمستفيدين", state: "مغلق" },
  { label: "محفظة الصندوق العام", state: "غير مفعّلة" },
  { label: "ربط قرار الصرف بهوية المؤسس", state: "غير منفّذ" },
];

export function FinancePanel() {
  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-primary">
            <Wallet className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-bold">الصندوق العام</h2>
            <p className="text-sm text-muted-foreground">لا رصيد ولا معاملات؛ الدفع مغلق بالكامل.</p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          لا يسجّل التطبيق أي تبرع أو صرف، ولا يعرض أرقاماً مالية. عند فتح التبرعات مستقبلاً سيحتاج الأمر
          تفعيل مدفوعات Pi على الخادم وربطها بسجل مالي حقيقي.
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <h2 className="font-bold">حالة المالية</h2>
        <ul className="flex flex-col gap-2">
          {WALLET_STEPS.map((s) => (
            <li key={s.label} className="flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2">
                <Lock className="size-4 text-muted-foreground" aria-hidden="true" />
                {s.label}
              </span>
              <Badge variant="outline">{s.state}</Badge>
            </li>
          ))}
        </ul>
        <p className="text-xs leading-relaxed text-muted-foreground">
          الصرف للمؤسس وحده، ولا صلاحية صرف مستقلة لأي مشرف. المؤسس والمشرفون متطوعون بلا أرباح.
        </p>
      </section>
    </div>
  );
}
