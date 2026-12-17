import { EyeOff, FileSearch, Landmark } from "lucide-react";

const PILLARS = [
  {
    icon: EyeOff,
    title: "خصوصية محمية",
    text: "تُخفى الأسماء والبيانات الشخصية عن العامة، وتبقى المستندات خلف روابط وصول خاصة.",
  },
  {
    icon: FileSearch,
    title: "سجل إجراءات لا يُمحى",
    text: "كل إجراء يُسجَّل باسم صاحبه ووقته، ولا يستطيع أي مشرف تعديله أو حذفه.",
  },
  {
    icon: Landmark,
    title: "لا صرف منفرد",
    text: "لا يملك أي مشرف صلاحية صرف مستقلة، والقرارات المالية تبقى تحت سيطرة المؤسس.",
  },
];

export function TrustPillars() {
  return (
    <section aria-labelledby="trust-title" className="flex flex-col gap-4">
      <h2 id="trust-title" className="text-xl font-bold">
        ثقة وشفافية
      </h2>
      <div className="grid gap-3 md:grid-cols-3">
        {PILLARS.map((pillar) => (
          <div key={pillar.title} className="flex flex-col gap-2 rounded-xl bg-secondary p-5">
            <pillar.icon className="size-6 text-primary" aria-hidden="true" />
            <h3 className="font-bold text-secondary-foreground">{pillar.title}</h3>
            <p className="text-sm leading-relaxed text-secondary-foreground/80">{pillar.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
