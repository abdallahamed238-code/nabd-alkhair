"use client";
import { PanelGuard } from "@/components/admin/panel-guard";
import { RequestQueue } from "@/components/admin/request-queue";
import { PageHeader } from "@/components/platform/page-header";

export default function VerificationPage() {
  return (
    <>
      <PageHeader
        title="لوحة التحقق"
        description="افحص الطلبات والمستندات المحالة إليك وتحقق من صحتها، ثم اعتمد أو ارفض بقرار بشري موثّق."
      />
      <PanelGuard panel="verification">{(actor) => <RequestQueue actor={actor} />}</PanelGuard>
    </>
  );
}
