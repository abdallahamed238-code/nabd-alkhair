import type { HelpRequest } from "./types";

export type IndicatorLevel = "ok" | "info" | "warn";

export interface Indicator {
  level: IndicatorLevel;
  text: string;
}

export interface Analysis {
  completeness: number;
  indicators: Indicator[];
}

const URGENT_WORDS = ["عاجل", "عاجلة", "جراحة", "حريق", "سيول", "إخلاء", "انهيار", "طارئ"];

function tokens(text: string): Set<string> {
  return new Set(
    text
      .replace(/[^\u0600-\u06FFa-zA-Z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2),
  );
}

export function similarity(a: string, b: string): number {
  const ta = tokens(a);
  const tb = tokens(b);
  if (ta.size === 0 || tb.size === 0) return 0;
  let shared = 0;
  ta.forEach((t) => {
    if (tb.has(t)) shared += 1;
  });
  return shared / (ta.size + tb.size - shared);
}

/**
 * Rule-based indicators that help a human reviewer. It never decides anything:
 * the output is advisory only.
 */
export function analyzeRequest(
  request: HelpRequest,
  all: HelpRequest[],
): Analysis {
  const indicators: Indicator[] = [];
  let score = 40;

  if (request.details.trim().length >= 120) {
    score += 25;
    indicators.push({ level: "ok", text: "وصف الحالة مفصّل بما يكفي للمراجعة." });
  } else {
    indicators.push({
      level: "warn",
      text: "وصف الحالة قصير؛ يُنصح بطلب تفاصيل إضافية من صاحب الطلب.",
    });
  }

  if (request.documents.length === 0) {
    indicators.push({ level: "warn", text: "لا توجد مستندات داعمة مرفقة." });
  } else {
    score += Math.min(25, request.documents.length * 10);
    indicators.push({
      level: "ok",
      text: `تم إرفاق ${request.documents.length} مستند داعم.`,
    });
  }

  const similar = all.filter(
    (other) =>
      other.id !== request.id &&
      (other.ownerUid === request.ownerUid ||
        similarity(
          `${other.title} ${other.details}`,
          `${request.title} ${request.details}`,
        ) >= 0.5),
  );
  if (similar.length > 0) {
    indicators.push({
      level: "warn",
      text: `يوجد ${similar.length} طلب/طلبات متشابهة أو من المستخدم نفسه (${similar
        .map((s) => s.id)
        .join("، ")}). راجعها قبل أي إجراء.`,
    });
  } else {
    score += 10;
    indicators.push({ level: "ok", text: "لا توجد طلبات مكررة أو متشابهة." });
  }

  const text = `${request.title} ${request.details}`;
  if (URGENT_WORDS.some((w) => text.includes(w))) {
    indicators.push({
      level: "info",
      text: "تحتوي الحالة على مؤشرات استعجال؛ قد تستحق أولوية في المراجعة.",
    });
  }

  if (!request.consentPublic) {
    indicators.push({
      level: "info",
      text: "لم يوافق صاحب الطلب على نشر الملخص العام؛ لن يظهر للعامة عند الاعتماد.",
    });
  }

  return { completeness: Math.min(100, score), indicators };
}

export function similarPublicTitles(
  draft: string,
  cases: { id: string; title: string; summary: string }[],
): { id: string; title: string }[] {
  return cases
    .filter((c) => similarity(draft, `${c.title} ${c.summary}`) >= 0.2)
    .slice(0, 3)
    .map((c) => ({ id: c.id, title: c.title }));
}
