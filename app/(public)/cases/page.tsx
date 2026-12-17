import { CasesBrowser } from "@/components/cases/cases-browser";
import { PageHeader } from "@/components/platform/page-header";

export default function CasesPage() {
  return (
    <>
      <PageHeader
        title="الحالات الإنسانية"
        description="حالات اعتُمدت بعد مراجعة بشرية كاملة. تُعرض ملخصاتها فقط بموافقة أصحابها، وتُخفى كل البيانات الشخصية."
      />
      <CasesBrowser />
    </>
  );
}
