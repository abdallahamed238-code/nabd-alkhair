"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CaseCard } from "@/components/platform/case-card";
import { usePlatform } from "@/contexts/platform-context";

export function FeaturedCases() {
  const { publicCases } = usePlatform();

  return (
    <section aria-labelledby="featured-title" className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 id="featured-title" className="text-xl font-bold">
          أحدث الحالات المعتمدة
        </h2>
        <Link href="/cases" className="flex items-center gap-1 text-sm font-medium text-primary">
          عرض الكل
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {publicCases.slice(0, 3).map((item) => (
          <CaseCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
