"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Bot, CheckCircle2, FileWarning, Info, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { DocumentList } from "@/components/platform/document-viewer";
import { RequestTimeline } from "@/components/platform/request-timeline";
import { StatusBadge } from "@/components/platform/status-badge";
import { usePlatform } from "@/contexts/platform-context";
import { analyzeRequest } from "@/lib/analysis";
import { formatDateTime } from "@/lib/format";
import {
  REQUIRED_DOCUMENTS,
  STATUS_META,
  TRANSITION_NOTE_REQUIRED,
  allowedTransitions,
  canSeePersonalData,
  requestCategoryLabel,
} from "@/lib/platform-config";
import type { RequestStatus, StaffAccount } from "@/lib/types";

const LEVEL_ICON = {
  ok: CheckCircle2,
  info: Info,
  warn: AlertTriangle,
};

export function RequestReview({
  requestId,
  actor,
  onClose,
}: {
  requestId: string | null;
  actor: StaffAccount;
  onClose: () => void;
}) {
  const { requests, transition } = usePlatform();
  const [note, setNote] = useState("");
  const [exemption, setExemption] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const request = requests.find((r) => r.id === requestId) ?? null;
  const personal = canSeePersonalData(actor.role);
  const missingDocuments = !!request && request.documents.length === 0 && !request.exemptionReason;

  function close() {
    setNote("");
    setExemption("");
    setError("");
    onClose();
  }

  async function move(to: RequestStatus) {
    if (!request) return;
    setBusy(true);
    const needsDocs = to === "under_review" || to === "verification";
    const result = await transition(request.id, to, note, needsDocs && missingDocuments ? exemption : undefined);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(`تم نقل الطلب إلى «${STATUS_META[to].label}»`);
    close();
  }

  const options = request ? allowedTransitions(actor.role, request.status) : [];
  const analysis = request && personal ? analyzeRequest(request, requests) : null;
  const expected = request ? REQUIRED_DOCUMENTS[request.category] : [];

  return (
    <Sheet open={request !== null} onOpenChange={(open) => !open && close()}>
      <SheetContent side="bottom" className="max-h-[92dvh] overflow-y-auto rounded-t-2xl sm:mx-auto sm:max-w-2xl">
        {request && (
          <>
            <SheetHeader className="text-start">
              <StatusBadge status={request.status} className="w-fit" />
              <SheetTitle className="text-balance">{request.title}</SheetTitle>
              <SheetDescription>
                {request.id} · {requestCategoryLabel(request)} · {request.governorate} ·{" "}
                {formatDateTime(request.createdAt)}
              </SheetDescription>
            </SheetHeader>

            <div className="flex flex-col gap-5 px-4 pb-6">
              {personal ? (
                <section className="flex flex-col gap-2 rounded-xl border bg-card p-4">
                  <h3 className="font-bold">بيانات الطلب</h3>
                  <p className="text-sm text-muted-foreground">
                    مقدّم الطلب: <span dir="ltr">@{request.ownerName}</span>
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{request.details}</p>
                </section>
              ) : (
                <p className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm">
                  <Lock className="size-4" aria-hidden="true" />
                  البيانات الشخصية غير متاحة لهذا الدور.
                </p>
              )}

              {personal && (
                <section className="flex flex-col gap-3 rounded-xl border bg-card p-4">
                  <h3 className="flex items-center gap-2 font-bold">
                    <Lock className="size-4 text-primary" aria-hidden="true" />
                    المستندات ({request.documents.length})
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    المطلوب لهذا النوع: {expected.join("، ")}.
                  </p>
                  {request.exemptionReason && (
                    <p className="flex items-start gap-2 rounded-lg bg-accent/20 p-3 text-sm leading-relaxed">
                      <FileWarning className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      <span>
                        استثناء موثّق من المستندات ({request.exemptionBy}): {request.exemptionReason}
                      </span>
                    </p>
                  )}
                  {!actor.permissions.viewDocuments ? (
                    <p className="text-sm text-muted-foreground">
                      لا تملك صلاحية عرض المستندات. عدد المرفقات: {request.documents.length}.
                    </p>
                  ) : request.documents.length === 0 ? (
                    <p className="text-sm text-muted-foreground">لا توجد مستندات مرفقة.</p>
                  ) : (
                    <DocumentList documents={request.documents} />
                  )}
                </section>
              )}

              {analysis && (
                <section className="flex flex-col gap-3 rounded-xl border border-accent bg-accent/10 p-4">
                  <h3 className="flex items-center gap-2 font-bold">
                    <Bot className="size-4 text-primary" aria-hidden="true" />
                    تحليل المساعد الذكي (استرشادي)
                  </h3>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span>اكتمال الطلب</span>
                      <span className="font-bold tabular-nums">{analysis.completeness}%</span>
                    </div>
                    <Progress value={analysis.completeness} aria-label="اكتمال الطلب" />
                  </div>
                  <ul className="flex flex-col gap-2">
                    {analysis.indicators.map((ind) => {
                      const Icon = LEVEL_ICON[ind.level];
                      return (
                        <li key={ind.text} className="flex items-start gap-2 text-sm leading-relaxed">
                          <Icon
                            className={
                              ind.level === "warn"
                                ? "mt-0.5 size-4 shrink-0 text-destructive"
                                : "mt-0.5 size-4 shrink-0 text-primary"
                            }
                            aria-hidden="true"
                          />
                          {ind.text}
                        </li>
                      );
                    })}
                  </ul>
                  <p className="text-xs text-muted-foreground">
                    هذه ملاحظات مساعدة فقط ولا تُتخذ بها قرارات. القرار النهائي دائماً بشري.
                  </p>
                </section>
              )}

              <section className="flex flex-col gap-3 rounded-xl border bg-card p-4">
                <h3 className="font-bold">مراحل المراجعة</h3>
                <RequestTimeline history={request.history} />
              </section>

              {options.length > 0 ? (
                <section className="flex flex-col gap-3 rounded-xl border bg-card p-4">
                  <h3 className="font-bold">اتخاذ إجراء</h3>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="note">ملاحظة القرار</Label>
                    <Textarea
                      id="note"
                      rows={3}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="تُسجَّل الملاحظة في المراحل وتصل لصاحب الطلب"
                    />
                    <p className="text-xs text-muted-foreground">
                      الملاحظة إلزامية عند:{" "}
                      {TRANSITION_NOTE_REQUIRED.map((s) => STATUS_META[s].label).join("، ")}.
                    </p>
                  </div>
                  {missingDocuments && (
                    <div className="flex flex-col gap-2 rounded-lg border border-accent bg-accent/10 p-3">
                      <Label htmlFor="exemption">لا توجد مستندات: سبب الاستثناء (للمتابعة)</Label>
                      <Textarea
                        id="exemption"
                        rows={3}
                        value={exemption}
                        onChange={(e) => setExemption(e.target.value)}
                        placeholder="مثال: حالة طارئة، وتم التحقق منها بالتواصل المباشر"
                      />
                      <p className="text-xs text-muted-foreground">
                        المستندات شرط للمراجعة. الاستثناء يُسجَّل باسمك في الطلب وفي سجل الإجراءات.
                      </p>
                    </div>
                  )}
                  {error && (
                    <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                      {error}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {options.map((to) => (
                      <Button
                        key={to}
                        disabled={busy}
                        variant={to === "rejected" ? "destructive" : to === "approved" ? "default" : "outline"}
                        onClick={() => move(to)}
                      >
                        {busy && <Spinner />}
                        {STATUS_META[to].label}
                      </Button>
                    ))}
                  </div>
                </section>
              ) : (
                <p className="rounded-lg bg-muted p-3 text-sm leading-relaxed">
                  لا توجد إجراءات متاحة لدورك على هذا الطلب في مرحلته الحالية.
                </p>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
