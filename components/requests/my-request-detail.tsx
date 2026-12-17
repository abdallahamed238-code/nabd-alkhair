"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Lock, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { DocumentList } from "@/components/platform/document-viewer";
import { RequestTimeline } from "@/components/platform/request-timeline";
import { StatusBadge } from "@/components/platform/status-badge";
import { usePlatform } from "@/contexts/platform-context";
import { formatDate } from "@/lib/format";
import { STATUS_META, requestCategoryLabel } from "@/lib/platform-config";

export function MyRequestDetail() {
  const params = useParams<{ id: string }>();
  const { myRequests, ready, addDocuments } = usePlatform();
  const [uploading, setUploading] = useState(false);
  const request = myRequests.find((r) => r.id === params.id);

  async function handleMore(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = "";
    if (!request || files.length === 0) return;
    setUploading(true);
    const errors = await addDocuments(request.id, files);
    setUploading(false);
    if (errors.length > 0) toast.error(errors.join("، "));
    else toast.success("تم رفع المستندات");
  }

  if (!request) {
    return (
      <Empty className="rounded-xl border bg-card">
        <EmptyHeader>
          <EmptyTitle>{ready ? "الطلب غير متاح" : "جارٍ التحميل"}</EmptyTitle>
          <EmptyDescription>تظهر هنا الطلبات التي قدّمتها بحسابك فقط.</EmptyDescription>
        </EmptyHeader>
        <Button asChild variant="outline">
          <Link href="/my-requests">العودة إلى طلباتي</Link>
        </Button>
      </Empty>
    );
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <Link href="/my-requests" className="flex items-center gap-1 text-sm font-medium text-primary">
        <ArrowRight className="size-4" aria-hidden="true" />
        كل طلباتي
      </Link>

      <header className="flex flex-col gap-2">
        <StatusBadge status={request.status} className="w-fit" />
        <h1 className="text-2xl font-bold text-balance">{request.title}</h1>
        <p className="text-sm text-muted-foreground">
          رقم الطلب {request.id} · {requestCategoryLabel(request)} · {request.governorate} ·{" "}
          {formatDate(request.createdAt)}
        </p>
        <p className="rounded-lg bg-secondary p-3 text-sm leading-relaxed text-secondary-foreground">
          {STATUS_META[request.status].description}
        </p>
      </header>

      <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <h2 className="font-bold">مراحل المراجعة</h2>
        <RequestTimeline history={request.history} />
      </section>

      <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <h2 className="font-bold">تفاصيل طلبك</h2>
        <p className="leading-relaxed text-pretty">{request.details}</p>
        <p className="text-sm text-muted-foreground">
          نشر الملخص العام: {request.consentPublic ? "موافق" : "غير موافق"}
        </p>
      </section>

      <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <h2 className="flex items-center gap-2 font-bold">
          <Lock className="size-4 text-primary" aria-hidden="true" />
          المستندات المرفقة
        </h2>
        {request.documents.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            لم تُرفق مستندات.
            {request.exemptionReason ? ` السبب الموثّق: ${request.exemptionReason}` : ""}
          </p>
        ) : (
          <DocumentList documents={request.documents} />
        )}
        <p className="text-xs text-muted-foreground">
          المستندات محمية ولا يراها إلا من يملك صلاحية التحقق، ويُسجَّل كل فتح لها.
        </p>
      </section>

      {(request.status === "needs_docs" || request.status === "new" || request.status === "under_review") && (
        <section className="flex flex-col gap-3 rounded-xl border bg-accent/20 p-5">
          <h2 className="font-bold">
            {request.status === "needs_docs" ? "أرسل المستندات المطلوبة" : "إضافة مستندات"}
          </h2>
          {request.status === "needs_docs" && (
            <p className="text-sm leading-relaxed">
              طلب فريق المراجعة مستندات إضافية. اقرأ الملاحظة في المراحل أعلاه ثم أرفقها هنا.
            </p>
          )}
          <label
            htmlFor="more-docs"
            className="relative flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-md border bg-background px-4 text-sm font-medium"
          >
            {uploading ? <Spinner /> : <Paperclip className="size-4" aria-hidden="true" />}
            إرفاق ملفات
            <input
              id="more-docs"
              type="file"
              multiple
              disabled={uploading}
              accept="application/pdf,image/*,.pdf,.jpg,.jpeg,.png,.webp"
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              onChange={handleMore}
            />
          </label>
        </section>
      )}
    </div>
  );
}
