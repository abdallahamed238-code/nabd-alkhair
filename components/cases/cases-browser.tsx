"use client";

import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { CaseCard } from "@/components/platform/case-card";
import { usePlatform } from "@/contexts/platform-context";
import { CATEGORIES, GOVERNORATES } from "@/lib/platform-config";

export function CasesBrowser() {
  const { publicCases } = usePlatform();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [governorate, setGovernorate] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim();
    return publicCases.filter(
      (c) =>
        (category === "all" || c.category === category) &&
        (governorate === "all" || c.governorate === governorate) &&
        (q === "" || `${c.title} ${c.summary}`.includes(q)),
    );
  }, [publicCases, query, category, governorate]);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem_12rem]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في الحالات"
            aria-label="ابحث في الحالات"
            className="bg-card ps-9"
          />
        </div>
        <Select dir="rtl" value={category} onValueChange={setCategory}>
          <SelectTrigger aria-label="تصفية حسب نوع المساعدة" className="w-full bg-card">
            <SelectValue placeholder="نوع المساعدة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل الأنواع</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select dir="rtl" value={governorate} onValueChange={setGovernorate}>
          <SelectTrigger aria-label="تصفية حسب المحافظة" className="w-full bg-card">
            <SelectValue placeholder="المحافظة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل المحافظات</SelectItem>
            {GOVERNORATES.map((g) => (
              <SelectItem key={g} value={g}>
                {g}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {filtered.length} حالة معتمدة
      </p>

      {filtered.length === 0 ? (
        <Empty className="rounded-xl border bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>لا توجد حالات مطابقة</EmptyTitle>
            <EmptyDescription>جرّب تغيير كلمات البحث أو إزالة بعض عوامل التصفية.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <CaseCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
