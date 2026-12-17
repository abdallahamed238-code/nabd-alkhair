import { PageHeader } from "@/components/platform/page-header";

export interface InfoSection {
  heading: string;
  body: string;
}

export function InfoPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: InfoSection[];
}) {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={title} description={intro} />
      <div className="flex flex-col gap-4">
        {sections.map((s) => (
          <section key={s.heading} className="flex flex-col gap-2 rounded-xl border bg-card p-5">
            <h2 className="font-bold">{s.heading}</h2>
            <p className="leading-relaxed text-muted-foreground text-pretty">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
