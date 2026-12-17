import { MyRequestsList } from "@/components/requests/my-requests-list";
import { PageHeader } from "@/components/platform/page-header";

export default function MyRequestsPage() {
  return (
    <>
      <PageHeader
        title="طلباتي"
        description="تابع حالة طلبك ومراحل مراجعته. هذه الصفحة خاصة بك وحدك."
      />
      <MyRequestsList />
    </>
  );
}
