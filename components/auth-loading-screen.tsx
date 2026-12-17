"use client";

import { useEffect, useState } from "react";
import { HeartPulse, TriangleAlert } from "lucide-react";
import { usePiAuth } from "@/contexts/pi-auth-context";

const SLOW_AFTER_MS = 15_000;

export function AuthLoadingScreen() {
  const { hasError, reinitialize } = usePiAuth();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (hasError) return;
    setSlow(false);
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [hasError]);

  const showRetry = hasError || slow;

  return (
    <main
      dir="rtl"
      className="flex min-h-dvh items-center justify-center bg-background px-6"
    >
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="flex justify-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground">
            {hasError ? (
              <TriangleAlert className="size-9" aria-hidden="true" />
            ) : (
              <HeartPulse className="size-9 animate-pulse" aria-hidden="true" />
            )}
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-primary">نبض الخير</h1>
          <p
            role="status"
            className={`text-sm leading-relaxed ${
              hasError ? "text-destructive" : "text-muted-foreground"
            }`}
          >
            {hasError
              ? "تعذّر تسجيل الدخول عبر Pi. تأكد من فتح التطبيق داخل Pi Browser ومن اتصالك بالإنترنت ثم أعد المحاولة."
              : slow
                ? "التحميل يستغرق وقتاً أطول من المعتاد. يمكنك إعادة المحاولة."
                : "جارٍ تسجيل الدخول عبر Pi..."}
          </p>
        </div>

        {showRetry && (
          <button
            type="button"
            onClick={reinitialize}
            className="rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            إعادة المحاولة
          </button>
        )}
      </div>
    </main>
  );
}
