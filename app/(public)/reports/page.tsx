import { ReportsView } from "@/components/reports/reports-view";
import { PageHeader } from "@/components/platform/page-header";

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        title="التقارير العامة"
        description="شفافية كاملة في مؤشرات المنصة، متاحة للجميع دون أي بيانات شخصية."
      />
      <ReportsView />
    </>
  );
}
