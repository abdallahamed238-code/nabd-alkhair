import { ContactForm } from "@/components/platform/contact-form";
import { PageHeader } from "@/components/platform/page-header";

const DEVELOPER_INFO = [
  { label: "قناة الدعم", value: "نموذج الرسائل أعلاه، ويصل مباشرة إلى صندوق الرسائل لدى الإدارة" },
  { label: "نطاق الدعم", value: "الأعطال التقنية والخصوصية وطلبات حذف البيانات" },
];

export default function ContactPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <PageHeader
          title="التواصل والدعم"
          description="لأي استفسار أو ملاحظة أو إبلاغ عن مشكلة أو طلب متعلق ببياناتك، اكتب لنا."
        />
        <ContactForm />
      </div>
      <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <h2 className="font-bold">الدعم</h2>
        <dl className="flex flex-col gap-2 text-sm">
          {DEVELOPER_INFO.map((d) => (
            <div key={d.label} className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <dt className="font-medium sm:w-36">{d.label}</dt>
              <dd className="text-muted-foreground">{d.value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs leading-relaxed text-muted-foreground">
          لا توجد قناة بريد أو هاتف مفعّلة حالياً، وإضافتها تحتاج بيانات تواصل حقيقية من المؤسس. الفريق
          متطوع بلا رواتب أو أرباح، ولا نلتزم بمدة رد محددة.
        </p>
      </section>
    </div>
  );
}
