"use client";

import { usePlatform } from "@/contexts/platform-context";
import { GOVERNORATES } from "@/lib/platform-config";

export function GovernorateNotice() {
  const { enabledGovernorates } = usePlatform();

  if (enabledGovernorates.length >= GOVERNORATES.length) {
    return null;
  }

  const isOnlySharqia =
    enabledGovernorates.length === 1 && enabledGovernorates[0] === "الشرقية";

  const govNames = enabledGovernorates.join("، ");

  return (
    <section
      aria-label="تنويه مهم"
      className="rounded-2xl border-2 border-primary/25 bg-primary/5 p-5 shadow-sm"
    >
      <h2 className="mb-2 text-base font-bold text-primary sm:text-lg">
        📢 تنويه مهم
      </h2>
      <div className="flex flex-col gap-2 text-sm leading-relaxed text-foreground/90 sm:text-base">
        <p>
          نحيطكم علمًا بأن استقبال طلبات المساعدة متاح حاليًا{" "}
          {isOnlySharqia ? (
            <>
              لمحافظة <strong className="font-bold text-primary">الشرقية</strong> فقط
            </>
          ) : (
            <>
              للمحافظات التالية فقط:{" "}
              <strong className="font-bold text-primary">{govNames}</strong>
            </>
          )}
          ، وذلك خلال المرحلة الحالية من إطلاق التطبيق.
        </p>
        <p>
          وسيتم الإعلان عن فتح باب استقبال الحالات من باقي المحافظات عند التوسع مستقبلًا.
        </p>
        <p className="font-medium text-primary">
          شكرًا لثقتكم، ونسأل الله أن يجعلنا دائمًا نبضًا للخير. 💚
        </p>
      </div>
    </section>
  );
}