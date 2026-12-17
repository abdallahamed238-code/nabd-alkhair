import Link from "next/link";
import { BadgeCheck, ChevronLeft, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import { requestCategoryLabel } from "@/lib/platform-config";
import type { PublicCase } from "@/lib/types";

export function CaseCard({ item }: { item: PublicCase }) {
  return (
    <Link
      href={`/cases/${item.id}`}
      className="group flex h-full flex-col gap-3 rounded-xl border bg-card p-4 transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <Badge variant="secondary" className="text-secondary-foreground">
          {requestCategoryLabel(item)}
        </Badge>
        <span className="flex items-center gap-1 text-xs font-medium text-primary">
          <BadgeCheck className="size-4" aria-hidden="true" />
          معتمدة
        </span>
      </div>
      <h3 className="text-base font-bold leading-snug text-balance">{item.title}</h3>
      <p className="flex-1 text-sm leading-relaxed text-muted-foreground text-pretty">
        {item.summary}
      </p>
      <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <MapPin className="size-3.5" aria-hidden="true" />
          {item.governorate} · {formatDate(item.approvedAt)}
        </span>
        <span className="flex items-center gap-0.5 font-medium text-primary">
          التفاصيل
          <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
