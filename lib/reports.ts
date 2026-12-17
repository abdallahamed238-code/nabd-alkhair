import type { HelpRequest, ReportSummary } from "./types";
import { CATEGORIES, STATUS_META, STATUS_ORDER } from "./platform-config";

export type { ReportSummary };

/** Aggregates only: no names, details or documents ever leave this function. */
export function summarizeRequests(requests: HelpRequest[]): ReportSummary {
  const byStatus = STATUS_ORDER.map((status) => ({
    status,
    label: STATUS_META[status].label,
    count: requests.filter((r) => r.status === status).length,
  }));

  const byCategory = CATEGORIES.map((c) => ({
    category: c.label,
    count: requests.filter((r) => r.category === c.id).length,
  })).filter((c) => c.count > 0);

  const govCounts = new Map<string, number>();
  requests.forEach((r) =>
    govCounts.set(r.governorate, (govCounts.get(r.governorate) ?? 0) + 1),
  );
  const byGovernorate = Array.from(govCounts.entries())
    .map(([governorate, count]) => ({ governorate, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const count = (s: string) => byStatus.find((b) => b.status === s)?.count ?? 0;

  return {
    total: requests.length,
    open: count("new") + count("under_review") + count("needs_docs") + count("verification"),
    approved: count("approved"),
    rejected: count("rejected"),
    published: requests.filter((r) => r.status === "approved" && r.consentPublic).length,
    byStatus,
    byCategory,
    byGovernorate,
  };
}

export const EMPTY_SUMMARY: ReportSummary = summarizeRequests([]);
