import { Lock, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/platform/page-header";

export default function FundPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="الصندوق العام"
        description="تدخل جميع التبرعات مستقبلاً في صندوق عام واحد، ويبقى القرار المالي بيد المؤسس وحده."
      />
      <div className="flex flex-col gap-5 rounded-xl border bg-card p-6">
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
          <Wallet className="size-6" aria-hidden="true" />
        </span>
        <h2 className="text-lg font-bold">التبرعات والصرف مغلقان حالياً</h2>
        <p className="leading-relaxed text-muted-foreground">
          لا تقبل المنصة أي تبرعات أو مدفوعات أو تحويلات Pi في هذه المرحلة، ولا يوجد رصيد معروض لأن
          الصندوق لم يُفتح بعد. سيُعلن عن فتح باب التبرع داخل المنصة عند اكتمال التجهيزات والمراجعة.
        </p>
        <ul className="flex flex-col gap-2 text-sm leading-relaxed">
          <li>صندوق واحد عام لجميع الحالات المعتمدة.</li>
          <li>الصرف للمؤسس وحده، ولا يملك أي مشرف صلاحية صرف مستقلة.</li>
          <li>المؤسس والمشرفون متطوعون، ولا يتقاضون أي أرباح أو عمولات.</li>
          <li>كل إجراء يُسجَّل في سجل الإجراءات.</li>
        </ul>
        <Button disabled size="lg">
          <Lock className="size-4" aria-hidden="true" />
          التبرع غير متاح حالياً
        </Button>
      </div>
    </div>
  );
}
