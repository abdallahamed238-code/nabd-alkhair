import type { ApplicantType, CategoryId, RequestStatus, StaffRole } from "./types";

/** Donations and payouts are closed. Nothing in the app moves money or Pi. */
export const PAYMENTS_ENABLED = false;

export const CATEGORIES: { id: CategoryId; label: string; hint?: string }[] = [
  { id: "food", label: "الغذاء" },
  { id: "medical", label: "العلاج" },
  { id: "education", label: "التعليم" },
  { id: "housing", label: "السكن والترميم" },
  { id: "emergency", label: "الطوارئ" },
  { id: "orphans", label: "الأيتام" },
  { id: "elderly", label: "كبار السن" },
  { id: "widows", label: "الأرامل" },
  { id: "disability", label: "ذوو الإعاقة" },
  { id: "neediest", label: "الأسر الأشد احتياجاً" },
  { id: "bride", label: "تجهيز العرائس" },
  { id: "debts", label: "سداد ديون الغارمين" },
  { id: "clothing", label: "الكسوة والبطاطين" },
  { id: "water", label: "المياه النظيفة" },
  {
    id: "hajj_umrah",
    label: "الحج والعمرة لغير القادرين",
    hint: "تخضع لضوابط تحقق واستحقاق إضافية.",
  },
  { id: "livelihood", label: "مصدر رزق" },
  { id: "other", label: "أخرى (حدّد النوع)" },
];

/** Documents the reviewers expect for each type of help. */
export const REQUIRED_DOCUMENTS: Record<CategoryId, string[]> = {
  medical: ["تقرير طبي حديث", "روشتة أو تكلفة العلاج"],
  food: ["إثبات الحالة الاجتماعية أو الدخل"],
  housing: ["صور توضح الحالة", "عقد إيجار أو ما يثبت السكن"],
  education: ["إثبات القيد الدراسي", "إثبات المصروفات"],
  livelihood: ["وصف المشروع", "إثبات الحالة الاجتماعية"],
  emergency: ["محضر أو إثبات الواقعة"],
  orphans: ["شهادة وفاة الوالد", "إثبات صفة الولي"],
  elderly: ["صورة بطاقة الرقم القومي", "إثبات الدخل"],
  widows: ["شهادة وفاة الزوج", "إثبات الدخل"],
  disability: ["تقرير طبي أو كارنيه الخدمات المتكاملة"],
  neediest: ["إثبات الحالة الاجتماعية أو الدخل"],
  bride: ["صورة بطاقة الرقم القومي", "عقد أو إثبات الخطبة", "قائمة الاحتياجات"],
  debts: ["إيصالات أو أحكام الديون"],
  clothing: ["إثبات الحالة الاجتماعية"],
  water: ["إثبات الحالة أو صور توضح المشكلة"],
  hajj_umrah: ["صورة بطاقة الرقم القومي", "إثبات عدم القدرة المالية"],
  other: ["أي مستند يوضح الحالة"],
};

export const APPLICANT_TYPES: { id: ApplicantType; label: string; description: string }[] = [
  { id: "self", label: "المستفيد نفسه", description: "أقدّم الطلب لنفسي أو لأسرتي." },
  {
    id: "representative",
    label: "ممثل عن المستفيد",
    description: "قريب أو وكيل يقدّم الطلب نيابة عن المستفيد.",
  },
  {
    id: "organization",
    label: "جهة مخوّلة",
    description: "جمعية أو مؤسسة أو جهة رسمية تقدّم الطلب للمستفيد.",
  },
];

/** Extra eligibility checks that the verification team applies to Hajj and Umrah requests. */
export const HAJJ_UMRAH_CRITERIA = [
  "إثبات عدم القدرة المالية على أداء النسك بنفسه.",
  "عدم سبق الاستفادة من دعم مماثل للحج أو العمرة.",
  "التحقق من الهوية والسن والحالة الصحية للمستفيد.",
  "مراجعة بشرية مضاعفة من التحقق ثم اعتماد المؤسس.",
];

export function applicantTypeLabel(id?: ApplicantType): string {
  return APPLICANT_TYPES.find((a) => a.id === id)?.label ?? "المستفيد نفسه";
}

export const GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "الدقهلية",
  "الشرقية",
  "الغربية",
  "المنوفية",
  "القليوبية",
  "البحيرة",
  "كفر الشيخ",
  "دمياط",
  "بورسعيد",
  "الإسماعيلية",
  "السويس",
  "الفيوم",
  "بني سويف",
  "المنيا",
  "أسيوط",
  "سوهاج",
  "قنا",
  "الأقصر",
  "أسوان",
];

export const APP_URL = "https://apphc0047.pinet.com";

export function categoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export const STATUS_ORDER: RequestStatus[] = [
  "new",
  "under_review",
  "needs_docs",
  "verification",
  "approved",
  "rejected",
];

export const STATUS_META: Record<
  RequestStatus,
  { label: string; description: string; className: string }
> = {
  new: {
    label: "جديد",
    description: "تم استلام الطلب وينتظر بدء المراجعة.",
    className: "bg-secondary text-secondary-foreground border-primary/20",
  },
  under_review: {
    label: "قيد المراجعة",
    description: "يراجع فريق الاستقبال بيانات الطلب.",
    className: "bg-primary/10 text-primary border-primary/30",
  },
  needs_docs: {
    label: "يحتاج مستندات إضافية",
    description: "نحتاج منك مستندات إضافية لاستكمال المراجعة.",
    className: "bg-accent/30 text-accent-foreground border-accent",
  },
  verification: {
    label: "قيد التحقق",
    description: "يتحقق فريق التحقق من صحة الطلب والمستندات.",
    className: "bg-primary/15 text-primary border-primary/40",
  },
  approved: {
    label: "معتمد",
    description: "اعتُمد الطلب بعد مراجعة بشرية كاملة.",
    className: "bg-primary text-primary-foreground border-primary",
  },
  rejected: {
    label: "مرفوض",
    description: "لم يستوفِ الطلب شروط الاعتماد.",
    className: "bg-destructive/10 text-destructive border-destructive/30",
  },
};

export const OPEN_STATUSES: RequestStatus[] = [
  "new",
  "under_review",
  "needs_docs",
  "verification",
];

export const ROLE_META: Record<
  StaffRole,
  { label: string; href: string; description: string }
> = {
  founder: {
    label: "المؤسس (مدير عام)",
    href: "/admin/founder",
    description:
      "إنشاء حسابات المشرفين وتعديل صلاحياتهم، والإشراف الكامل على الطلبات والتقارير وسجل الإجراءات والأرشيف.",
  },
  deputy_founder: {
    label: "نائب المؤسس",
    href: "/admin/founder",
    description:
      "نفس صلاحيات المؤسس في الإشراف الكامل على الطلبات والمشرفين والتقارير وسجل الإجراءات والأرشيف.",
  },
  intake: {
    label: "استقبال الحالات",
    href: "/admin/intake",
    description: "استقبال الطلبات الجديدة وتصنيفها الأولي ضمن اختصاص الاستقبال.",
  },
  verification: {
    label: "التحقق",
    href: "/admin/verification",
    description: "فحص الطلبات والمستندات والتحقق من صحتها قبل الاعتماد.",
  },
  oversight: {
    label: "الرقابة والتقارير",
    href: "/admin/oversight",
    description: "متابعة الالتزام وسجل الإجراءات وإعداد التقارير الشفافة.",
  },
};

/** Statuses each role is allowed to see in its queue. */
export const ROLE_SCOPE: Record<StaffRole, RequestStatus[]> = {
  founder: STATUS_ORDER,
  deputy_founder: STATUS_ORDER,
  intake: ["new", "under_review", "needs_docs"],
  verification: ["verification"],
  oversight: STATUS_ORDER,
};

type TransitionMap = Partial<Record<RequestStatus, RequestStatus[]>>;

const INTAKE_TRANSITIONS: TransitionMap = {
  new: ["under_review", "needs_docs"],
  under_review: ["needs_docs", "verification"],
  needs_docs: ["under_review"],
};

const VERIFICATION_TRANSITIONS: TransitionMap = {
  verification: ["approved", "rejected", "needs_docs"],
};

export const ROLE_TRANSITIONS: Record<StaffRole, TransitionMap> = {
  founder: { ...INTAKE_TRANSITIONS, ...VERIFICATION_TRANSITIONS },
  deputy_founder: { ...INTAKE_TRANSITIONS, ...VERIFICATION_TRANSITIONS },
  intake: INTAKE_TRANSITIONS,
  verification: VERIFICATION_TRANSITIONS,
  oversight: {},
};

export function allowedTransitions(
  role: StaffRole,
  from: RequestStatus,
): RequestStatus[] {
  return ROLE_TRANSITIONS[role][from] ?? [];
}

export function canSeePersonalData(role: StaffRole): boolean {
  return role !== "oversight";
}

export function canOpenPanel(role: StaffRole, panel: StaffRole): boolean {
  return role === "founder" || role === "deputy_founder" || role === panel;
}

export const TRANSITION_NOTE_REQUIRED: RequestStatus[] = [
  "needs_docs",
  "rejected",
];

export const MAX_DOCUMENTS = 6;
export const MAX_DOCUMENT_BYTES = 3 * 1024 * 1024;
export const MAX_PICKED_BYTES = 25 * 1024 * 1024;
export const ALLOWED_DOCUMENT_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const MIME_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export const BACKUP_LIMIT = 5;

export function requestCategoryLabel(r: { category: CategoryId; otherCategory?: string }): string {
  return r.category === "other" && r.otherCategory
    ? `أخرى: ${r.otherCategory}`
    : categoryLabel(r.category);
}