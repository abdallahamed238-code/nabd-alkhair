const STEPS = [
  {
    title: "تقديم الطلب",
    text: "يسجّل صاحب الحاجة الدخول بحساب Pi ويرسل طلبه مع مستنداته الداعمة.",
  },
  {
    title: "الاستقبال والمراجعة",
    text: "يصنّف فريق الاستقبال الطلب ويطلب مستندات إضافية عند الحاجة.",
  },
  {
    title: "التحقق",
    text: "يفحص فريق التحقق صحة البيانات والمستندات من خلال روابط وصول خاصة.",
  },
  {
    title: "الاعتماد البشري",
    text: "لا تُنشر حالة ولا يُتخذ قرار نهائي إلا بعد اعتماد بشري موثّق في سجل الإجراءات.",
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="flex flex-col gap-4">
      <h2 id="how-title" className="text-xl font-bold">
        كيف يعمل نبض الخير
      </h2>
      <ol className="grid gap-3 md:grid-cols-4">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-3 rounded-xl border bg-card p-4 md:flex-col">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-primary">
              {index + 1}
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="font-bold">{step.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
