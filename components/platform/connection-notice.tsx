"use client";

import { CloudOff } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePlatform } from "@/contexts/platform-context";

export function ConnectionNotice() {
  const { connection, connectionMessage, refresh } = usePlatform();
  if (connection === "ok") return null;
  if (connection === "loading") {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm text-muted-foreground">
        <Spinner />
        جارٍ تحميل البيانات من الخادم...
      </div>
    );
  }
  return (
    <Alert variant="destructive">
      <CloudOff className="size-4" aria-hidden="true" />
      <AlertTitle>الخدمة المركزية غير متاحة</AlertTitle>
      <AlertDescription className="flex flex-col gap-3">
        <p>{connectionMessage}</p>
        {connection !== "unconfigured" && (
          <Button variant="outline" size="sm" className="w-fit" onClick={() => refresh()}>
            إعادة المحاولة
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
