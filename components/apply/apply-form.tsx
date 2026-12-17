"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle, Camera, FileText, Lock, Paperclip, X } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { ConnectionNotice } from "@/components/platform/connection-notice";
import { usePlatform } from "@/contexts/platform-context";
import { similarPublicTitles } from "@/lib/analysis";
import { formatFileSize } from "@/lib/format";
import { prepareFile } from "@/lib/platform-api";
import {
  APPLICANT_TYPES,
  CATEGORIES,
  HAJJ_UMRAH_CRITERIA,
  MAX_DOCUMENTS,
  MAX_PICKED_BYTES,
  OPEN_STATUSES,
  REQUIRED_DOCUMENTS,
} from "@/lib/platform-config";
import type { ApplicantType, CategoryId } from "@/lib/types";

interface PickedFile {
  key: string;
  file: File;
  previewUrl: string | null;
}

export function ApplyForm() {
  const router = useRouter();
  const { myRequests, publicCases, submitRequest, connection, me, enabledGovernorates } = usePlatform();

  const [applicantType, setApplicantType] = useState<ApplicantType>("self");
  const [representativeName, setRepresentativeName] = useState("");
  const [relationOrAuthority, setRelationOrAuthority] = useState("");
  const [hasPiAccount, setHasPiAccount] = useState(true);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CategoryId | "">("");
  const [otherCategory, setOtherCategory] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [details, setDetails] = useState("");
  const [consentPublic, setConsentPublic] = useState(false);
  const [picked, setPicked] = useState<PickedFile[]>([]);
  const [exempt, setExempt] = useState(false);
  const [exemptionReason, setExemptionReason] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    return () => {
      picked.forEach((p) => p.previewUrl && URL.revokeObjectURL(p.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openRequest = myRequests.find((r) => OPEN_STATUSES.includes(r.status));
  const similar = useMemo(
    () => similarPublicTitles(`${title} ${details}`, publicCases),
    [title, details, publicCases],
  );
  const required = category ? REQUIRED_DOCUMENTS[category] : [];

  async function handleFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const list = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = "";
    if (list.length === 0) return;
    setUploadError("");
    setProcessing(true);
    const next = [...picked];
    const errors: string[] = [];
    for (const original of list) {
      if (next.length >= MAX_DOCUMENTS) {
        errors.push(`يمكن إرفاق ${MAX_DOCUMENTS} مستندات كحدٍّ أقصى.`);
        break;
      }
      if (original.size > MAX_PICKED_BYTES) {
        errors.push(`«${original.name}» أكبر من الحد المسموح للاختيار.`);
        continue;
      }
      const prepared = await prepareFile(original);
      if (!prepared.file) {
        errors.push(prepared.error ?? `تعذّر قراءة «${original.name}».`);
        continue;
      }
      const file = prepared.file;
      const key = `${file.name}-${file.size}-${file.lastModified}`;
      if (next.some((p) => p.key === key)) continue;
      next.push({
        key,
        file,
        previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
      });
    }
    setPicked(next);
    setUploadError(errors.join(" "));
    setProcessing(false);
  }

  function removeFile(key: string) {
    setPicked((prev) => {
      const target = prev.find((p) => p.key === key);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.key !== key);
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError("");
    if (title.trim().length < 5) return setFormError("أدخل عنواناً واضحاً للطلب (٥ أحرف على الأقل).");
    if (!category) return setFormError("اختر نوع المساعدة المطلوبة.");
    if (category === "other" && otherCategory.trim().length < 3) {
      return setFormError("اكتب نوع المساعدة المطلوبة في خانة «أخرى».");
    }
    if (!governorate) return setFormError("اختر المحافظة.");
    if (details.trim().length < 30) {
      return setFormError("اشرح حالتك بما لا يقل عن ٣٠ حرفاً ليتمكن الفريق من مراجعتها.");
    }
    if (applicantType !== "self") {
      if (representativeName.trim().length < 3) return setFormError("أدخل اسم الممثل أو الجهة المخوّلة.");
      if (relationOrAuthority.trim().length < 3) {
        return setFormError("وضّح صلتك بالمستفيد أو سند التفويض.");
      }
    }
    if (picked.length === 0) {
      if (!exempt) {
        return setFormError("أرفق مستنداً واحداً على الأقل، أو اختر «لا أستطيع إرفاق مستندات» واذكر السبب.");
      }
      if (exemptionReason.trim().length < 15) {
        return setFormError("اكتب سبب عدم توفر المستندات (١٥ حرفاً على الأقل) ليُسجَّل في الطلب.");
      }
    }
    setSubmitting(true);
    const result = await submitRequest(
      {
        applicantType,
        representativeName,
        relationOrAuthority,
        hasPiAccount,
        title,
        category,
        otherCategory,
        governorate,
        details,
        consentPublic,
        exemptionReason: picked.length === 0 ? exemptionReason : "",
      },
      picked.map((p) => p.file),
    );
    setSubmitting(false);
    if (!result.ok) {
      setFormError(result.error);
      toast.error("تعذّر حفظ الطلب");
      return;
    }
    if (result.uploadErrors.length > 0) {
      toast.warning(`حُفظ الطلب، لكن تعذّر رفع بعض المستندات: ${result.uploadErrors.join("، ")}`);
    } else {
      toast.success("تم استلام طلبك وسيراجعه فريق الاستقبال");
    }
    router.push(`/my-requests/${result.id}`);
  }

  if (connection !== "ok") return <ConnectionNotice />;

  if (me.blocked) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="size-4" aria-hidden="true" />
        <AlertTitle>تعذّر تقديم الطلب</AlertTitle>
        <AlertDescription>تم إيقاف تقديم الطلبات لهذا الحساب. تواصل مع الإدارة للمراجعة.</AlertDescription>
      </Alert>
    );
  }

  if (openRequest) {
    return (
      <Alert>
        <AlertTriangle className="size-4" aria-hidden="true" />
        <AlertTitle>لديك طلب قيد المعالجة</AlertTitle>
        <AlertDescription className="flex flex-col gap-3">
          <p>
            لمنع تكرار الطلبات، لا يمكن تقديم طلب جديد قبل انتهاء طلبك الحالي ({openRequest.id}).
          </p>
          <Button asChild className="w-fit">
            <Link href={`/my-requests/${openRequest.id}`}>متابعة طلبي</Link>
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 rounded-xl border bg-card p-4 sm:p-5" noValidate>
      <div className="flex flex-col gap-2">
        <Label htmlFor="applicantType">صفة مقدّم الطلب</Label>
        <Select dir="rtl" value={applicantType} onValueChange={(v) => setApplicantType(v as ApplicantType)}>
          <SelectTrigger id="applicantType" className="h-11 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {APPLICANT_TYPES.map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.label}
              </SelectItem>
           ))}
          </SelectContent>
        </Select>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {APPLICANT_TYPES.find((a) => a.id === applicantType)?.description} لا يلزم المستفيد أن يملك
          حساب Pi أو محفظة.
        </p>
      </div>

      {applicantType !== "self" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="rep-name">
              {applicantType === "organization" ? "اسم الجهة" : "اسم الممثل"}
            </Label>
            <Input
              id="rep-name"
              className="h-11"
              value={representativeName}
              onChange={(e) => setRepresentativeName(e.target.value)}
              maxLength={80}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="rep-relation">
              {applicantType === "organization" ? "سند التفويض أو الترخيص" : "صلتك بالمستفيد"}
            </Label>
            <Input
              id="rep-relation"
              className="h-11"
              value={relationOrAuthority}
              onChange={(e) => setRelationOrAuthority(e.target.value)}
              maxLength={120}
            />
          </div>
        </div>
      )}

      <div className="flex items-start gap-3 rounded-lg bg-secondary p-4">
        <Checkbox
          id="has-pi"
          checked={hasPiAccount}
          onCheckedChange={(v) => setHasPiAccount(v === true)}
          className="mt-1"
        />
        <Label htmlFor="has-pi" className="flex-col items-start gap-1 leading-relaxed">
          <span>المستفيد يستخدم Pi</span>
          <span className="text-xs font-normal text-muted-foreground">
            للإحصاء فقط، ولا يؤثر على قبول الطلب أو أولويته.
          </span>
        </Label>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="title">عنوان الطلب</Label>
        <Input
          id="title"
          className="h-11"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="مثال: تكلفة علاج لوالدتي"
          maxLength={90}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="category">نوع المساعدة</Label>
          <Select dir="rtl" value={category} onValueChange={(v) => setCategory(v as CategoryId)}>
            <SelectTrigger id="category" className="h-11 w-full">
              <SelectValue placeholder="اختر النوع" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="governorate">المحافظة</Label>
          <Select dir="rtl" value={governorate} onValueChange={setGovernorate}>
            <SelectTrigger id="governorate" className="h-11 w-full">
              <SelectValue placeholder="اختر المحافظة" />
            </SelectTrigger>
            <SelectContent>
              {enabledGovernorates.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {category === "other" && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="other-category">اكتب نوع المساعدة</Label>
          <Input
            id="other-category"
            className="h-11"
            value={otherCategory}
            onChange={(e) => setOtherCategory(e.target.value)}
            maxLength={60}
            placeholder="مثال: أجهزة تعويضية"
          />
        </div>
      )}

      {category === "hajj_umrah" && (
        <Alert>
          <AlertTriangle className="size-4" aria-hidden="true" />
          <AlertTitle>ضوابط الاستحقاق للحج والعمرة</AlertTitle>
          <AlertDescription>
            <ul className="flex list-disc flex-col gap-1 ps-5">
              {HAJJ_UMRAH_CRITERIA.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="details">شرح الحالة</Label>
        <Textarea
          id="details"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          rows={6}
          placeholder="اشرح ظروفك والمساعدة المطلوبة بوضوح. لا تكتب أرقام بطاقات أو كلمات مرور."
        />
        <p className="text-xs text-muted-foreground">{details.trim().length} حرف</p>
      </div>

      {similar.length > 0 && (
        <Alert>
          <AlertTriangle className="size-4" aria-hidden="true" />
          <AlertTitle>توجد حالات معتمدة مشابهة</AlertTitle>
          <AlertDescription className="flex flex-col gap-1.5">
            <p>يمكنك مراجعتها، ويمكنك المتابعة بتقديم طلبك إن كانت حالتك مختلفة.</p>
            <ul className="flex flex-col gap-1">
              {similar.map((s) => (
                <li key={s.id}>
                  <Link href={`/cases/${s.id}`} className="font-medium text-primary underline">
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-medium">المستندات الداعمة (مطلوبة للمراجعة)</legend>
        {required.length > 0 && (
          <div className="rounded-lg bg-secondary p-3 text-sm leading-relaxed">
            <p className="mb-1 font-medium">المستندات المقترحة لهذا النوع:</p>
            <ul className="list-disc ps-5 text-muted-foreground">
              {required.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4">
          <div className="grid gap-2 sm:grid-cols-2">
            <label
              htmlFor="documents"
              className="relative flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border bg-background px-4 text-sm font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
            >
              <Paperclip className="size-4" aria-hidden="true" />
              اختيار ملفات
              <input
                id="documents"
                type="file"
                
                accept="application/pdf,image/*,.pdf,.jpg,.jpeg,.png,.webp"
                className="absolute inset-0 size-full cursor-pointer opacity-0"
                onChange={handleFiles}
              />
            </label>
            <label
              htmlFor="documents-camera"
              className="relative flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border bg-background px-4 text-sm font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
            >
              <Camera className="size-4" aria-hidden="true" />
              تصوير بالكاميرا
              <input
                id="documents-camera"
                type="file"
                accept="image/*"
                
                className="absolute inset-0 size-full cursor-pointer opacity-0"
                onChange={handleFiles}
              />
            </label>
          </div>
          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            PDF أو صور (JPG/PNG/WebP)، حتى {MAX_DOCUMENTS} مستندات. تُصغَّر الصور تلقائياً على هاتفك قبل
            الرفع، وتُحفظ بشكل خاص ولا تُعرض للعامة.
          </p>
          {processing && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
              <Spinner /> جارٍ تجهيز الملفات...
            </p>
          )}
        </div>
        {uploadError && (
          <p role="alert" className="text-sm text-destructive">
            {uploadError}
          </p>
        )}
        {picked.length > 0 && (
          <ul className="flex flex-col gap-2">
            {picked.map((p) => (
              <li
                key={p.key}
                className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2 text-sm"
              >
                <span className="flex min-w-0 items-center gap-2">
                  {p.previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.previewUrl}
                      alt={`معاينة ${p.file.name}`}
                      className="size-12 shrink-0 rounded-md object-cover"
                    />
                  ) : (
                    <FileText className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  )}
                  <span className="min-w-0 flex-1 truncate">{p.file.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatFileSize(p.file.size)}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label={`إزالة ${p.file.name}`}
                  className="flex size-10 shrink-0 items-center justify-center rounded hover:bg-background"
                  onClick={() => removeFile(p.key)}
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {picked.length === 0 && (
          <div className="flex flex-col gap-3 rounded-lg bg-secondary p-4">
            <div className="flex items-start gap-3">
              <Checkbox
                id="exempt"
                checked={exempt}
                onCheckedChange={(v) => setExempt(v === true)}
                className="mt-1"
              />
              <Label htmlFor="exempt" className="flex-col items-start gap-1 leading-relaxed">
                <span>لا أستطيع إرفاق مستندات</span>
                <span className="text-xs font-normal text-muted-foreground">
                  استثناء موثّق: يُسجَّل السبب في الطلب وفي سجل الإجراءات ويراجعه الفريق.
                </span>
              </Label>
            </div>
            {exempt && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="exempt-reason">سبب عدم توفر المستندات</Label>
                <Textarea
                  id="exempt-reason"
                  rows={3}
                  value={exemptionReason}
                  onChange={(e) => setExemptionReason(e.target.value)}
                  maxLength={400}
                />
              </div>
            )}
          </div>
        )}
      </fieldset>

      <div className="flex items-start gap-3 rounded-lg bg-secondary p-4">
        <Checkbox
          id="consent"
          checked={consentPublic}
          onCheckedChange={(v) => setConsentPublic(v === true)}
          className="mt-1"
        />
        <Label htmlFor="consent" className="flex-col items-start gap-1 leading-relaxed">
          <span>أوافق على نشر ملخص عام لحالتي بعد اعتمادها</span>
          <span className="text-xs font-normal text-muted-foreground">
            يُنشر الملخص دون اسمي أو بياناتي الشخصية. بدون موافقتك لن تظهر حالتك للعامة.
          </span>
        </Label>
      </div>

      {formError && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {formError}
        </p>
      )}

      <Button type="submit" size="lg" className="h-12" disabled={submitting || processing}>
        {submitting && <Spinner />}
        إرسال الطلب
      </Button>
    </form>
  );
}
