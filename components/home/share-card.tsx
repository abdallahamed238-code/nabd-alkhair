"use client";

import { QRCodeSVG } from "qrcode.react";
import { APP_URL } from "@/lib/platform-config";

export function ShareCard() {
  return (
    <section
      aria-labelledby="share-title"
      className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-6 text-center"
    >
      <h2 id="share-title" className="text-lg font-bold">
        شارك نبض الخير
      </h2>
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
        امسح الرمز من هاتف آخر أو انسخ الرابط أدناه لدعوة من تعرفهم إلى المنصة.
      </p>
      <div className="rounded-xl border-2 border-accent bg-background p-3">
        <QRCodeSVG value={APP_URL} size={176} level="M" role="img" aria-label="رمز QR لرابط تطبيق نبض الخير" />
      </div>
      <a
        href={APP_URL}
        dir="ltr"
        className="break-all rounded-md bg-secondary px-3 py-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        {APP_URL}
      </a>
    </section>
  );
}
