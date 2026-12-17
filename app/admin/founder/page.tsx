"use client";
import { FounderPanel } from "@/components/admin/founder-panel";
import { PanelGuard } from "@/components/admin/panel-guard";
import { PageHeader } from "@/components/platform/page-header";

export default function FounderPage() {
  return (
    <>
      <PageHeader
        title="لوحة المؤسس"
        description="إدارة المشرفين وصلاحياتهم، والإشراف الكامل على الطلبات والتقارير والسجل والأرشيف."
      />
      <PanelGuard panel="founder">{(actor) => <FounderPanel actor={actor} />}</PanelGuard>
    </>
  );
}
