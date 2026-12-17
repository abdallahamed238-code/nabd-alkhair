import { ApplyForm } from "@/components/apply/apply-form";
import { PageHeader } from "@/components/platform/page-header";

export default function ApplyPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="تقديم طلب مساعدة"
        description="املأ البيانات بدقة وأرفق ما يدعم حالتك. يراجع الطلب فريق بشري على مراحل، ولا يُنشر منه شيء دون موافقتك."
      />
      <ApplyForm />
    </div>
  );
}
