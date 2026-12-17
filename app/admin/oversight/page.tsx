"use client";
import { OversightPanel } from "@/components/admin/oversight-panel";
import { PanelGuard } from "@/components/admin/panel-guard";
import { PageHeader } from "@/components/platform/page-header";

export default function OversightPage() {
  return (
    <>
      <PageHeader
        title="لوحة الرقابة والتقارير"
        description="تابع الالتزام وسجل الإجراءات وأعدّ التقارير الشفافة دون الاطلاع على بيانات شخصية."
      />
      <PanelGuard panel="oversight">{(actor) => <OversightPanel actor={actor} />}</PanelGuard>
    </>
  );
}
