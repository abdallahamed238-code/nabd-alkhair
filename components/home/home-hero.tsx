"use client";

import Link from "next/link";
import { ChevronLeft, HandHeart, HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePlatform } from "@/contexts/platform-context";

export function HomeHero() {
  const { me, publicCases, summary, connection } = usePlatform();
  const live = connection === "ok";

  return (
    <section className="rise-in overflow-hidden rounded-2xl bg-primary text-primary-foreground">
      <div className="flex flex-col gap-5 p-5 md:gap-6 md:p-10">
        <div className="flex items-center gap-2 text-sm text-primary-foreground/80">
          <HeartPulse className="size-4 text-accent" aria-hidden="true" />
          أهلاً {me.name}، منصة مصرية داخل Pi Browser
        </div>
        <h1 className="max-w-2xl text-3xl font-bold leading-tight text-balance md:text-5xl md:leading-tight">
          كل نبضة خير تبدأ{" "}
          <span className="border-b-4 border-accent">بحالة موثوقة</span>
        </h1>
        <p className="max-w-xl text-base leading-relaxed text-primary-foreground/85 text-pretty md:text-lg">
          نستقبل طلبات المحتاجين في مصر، ويتحقق منها فريق بشري متطوع على مراحل واضحة، ثم نعرض الحالات
          المعتمدة والتقارير بشفافية كاملة دون كشف أي بيانات شخصية.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild size="lg" className="h-12 bg-accent text-accent-foreground hover:bg-accent/90">
            <Link href="/cases">
              تصفّح الحالات المعتمدة
              <ChevronLeft className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-12 border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
          >
            <Link href="/apply">
              <HandHeart className="size-4" aria-hidden="true" />
              أحتاج إلى مساعدة
            </Link>
          </Button>
        </div>
      </div>
      <dl className="grid grid-cols-3 divide-x divide-x-reverse divide-primary-foreground/15 border-t border-primary-foreground/15 bg-admin/30">
        <div className="flex flex-col items-center gap-0.5 px-2 py-4">
          <dd className="text-2xl font-bold text-accent">{live ? publicCases.length : "—"}</dd>
          <dt className="text-center text-xs text-primary-foreground/80">حالة معتمدة معروضة</dt>
        </div>
        <div className="flex flex-col items-center gap-0.5 px-2 py-4">
          <dd className="text-2xl font-bold text-accent">{live ? summary.total : "—"}</dd>
          <dt className="text-center text-xs text-primary-foreground/80">طلب مسجّل</dt>
        </div>
        <div className="flex flex-col items-center gap-0.5 px-2 py-4">
          <dd className="text-2xl font-bold text-accent">٣</dd>
          <dt className="text-center text-xs text-primary-foreground/80">مراحل مراجعة بشرية</dt>
        </div>
      </dl>
    </section>
  );
}
