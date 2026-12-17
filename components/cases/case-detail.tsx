"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, BadgeCheck, Lock, MapPin, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { usePlatform } from "@/contexts/platform-context";
import { requestCategoryLabel } from "@/lib/platform-config";
import { formatDate } from "@/lib/format";

export function CaseDetail() {
  const params = useParams<{ id: string }>();
  const { publicCases, ready } = usePlatform();
  const item = publicCases.find((c) => c.id === params.id);

  if (!item) {
    return (
      <Empty className="rounded-xl border bg-card">
        <EmptyHeader>
          <EmptyTitle>{ready ? "الحالة غير متاحة" : "جارٍ التحميل"}</EmptyTitle>
          <EmptyDescription>
            تُعرض هنا الحالات المعتمدة المصرّح بنشرها فقط.
          </EmptyDescription>
        </EmptyHeader>
        <Button asChild variant="outline">
          <Link href="/cases">العودة إلى الحالات</Link>
        </Button>
      </Empty>
    );
  }

  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-5">
      <Link href="/cases" className="flex items-center gap-1 text-sm font-medium text-primary">
        <ArrowRight className="size-4" aria-hidden="true" />
        كل الحالات
      </Link>

      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="text-secondary-foreground">
            {requestCategoryLabel(item)}
          </Badge>
          <span className="flex items-center gap-1 text-sm font-medium text-primary">
            <BadgeCheck className="size-4" aria-hidden="true" />
            حالة معتمدة
          </span>
        </div>
        <h1 className="text-2xl font-bold leading-snug text-balance md:text-3xl">{item.title}</h1>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4" aria-hidden="true" />
          {item.governorate} · اعتُمدت في {formatDate(item.approvedAt)}
        </p>
      </header>

      <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <h2 className="font-bold">ملخص الحالة</h2>
        <p className="leading-relaxed text-pretty">{item.summary}</p>
        <dl className="mt-1 grid grid-cols-2 gap-3 border-t pt-4 text-sm">
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">نوع المساعدة</dt>
            <dd className="font-medium">{requestCategoryLabel(item)}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">مراحل المراجعة</dt>
            <dd className="font-medium">استقبال، تحقق، اعتماد بشري</dd>
          </div>
        </dl>
      </section>

      <Alert>
        <ShieldCheck className="size-4" aria-hidden="true" />
        <AlertTitle>بيانات محمية</AlertTitle>
        <AlertDescription>
          أُخفيت الأسماء وبيانات التواصل والمستندات حمايةً لخصوصية أصحاب الحالات.
        </AlertDescription>
      </Alert>

      <Button disabled size="lg" className="w-full">
        <Lock className="size-4" aria-hidden="true" />
        التبرع مغلق حالياً
      </Button>
    </article>
  );
}
