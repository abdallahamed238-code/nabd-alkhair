"use client";
import { PanelGuard } from "@/components/admin/panel-guard";
import { RequestQueue } from "@/components/admin/request-queue";
import { PageHeader } from "@/components/platform/page-header";

export default function IntakePage() {
  return (
    <>
      <PageHeader
        title="لوحة استقبال الحالات"
        description="استقبل الطلبات الجديدة وصنّفها أولياً، واطلب المستندات الناقصة أو أحِلها إلى التحقق."
      />
      <PanelGuard panel="intake">{(actor) => <RequestQueue actor={actor} />}</PanelGuard>
    </>
  );
}
