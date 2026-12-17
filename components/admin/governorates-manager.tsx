"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { usePlatform } from "@/contexts/platform-context";
import { GOVERNORATES } from "@/lib/platform-config";

export function GovernoratesManager() {
  const { enabledGovernorates, setGovernorates } = usePlatform();
  const [saving, setSaving] = useState(false);

  async function toggleGovernorate(gov: string, checked: boolean) {
    let next: string[];
    if (checked) {
      next = Array.from(new Set([...enabledGovernorates, gov]));
    } else {
      if (enabledGovernorates.length <= 1) {
        toast.error("يجب أن تظل محافظة واحدة مفعّلة على الأقل.");
        return;
      }
      next = enabledGovernorates.filter((g) => g !== gov);
    }

    setSaving(true);
    const res = await setGovernorates(next);
    setSaving(false);

    if (res.ok) {
      toast.success(checked ? `تم تفعيل محافظة ${gov}` : `تم إيقاف محافظة ${gov}`);
    } else {
      toast.error(res.error ?? "تعذّر حفظ التعديل");
    }
  }

  async function enableAll() {
    setSaving(true);
    const res = await setGovernorates([...GOVERNORATES]);
    setSaving(false);
    if (res.ok) {
      toast.success("تم تفعيل جميع محافظات الجمهورية");
    } else {
      toast.error(res.error ?? "تعذّر حفظ التعديل");
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div className="flex items-center gap-2">
          <MapPin className="size-5 text-primary" aria-hidden="true" />
          <div>
            <h2 className="text-base font-semibold">إدارة المحافظات المتاحة للتقديم</h2>
            <p className="text-xs text-muted-foreground">
              المحافظات المفعّلة فقط هي التي تظهر للمستخدمين في نموذج تقديم الطلب ({enabledGovernorates.length} من {GOVERNORATES.length}).
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={saving || enabledGovernorates.length === GOVERNORATES.length}
          onClick={enableAll}
        >
          تفعيل الكل
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {GOVERNORATES.map((gov) => {
          const isEnabled = enabledGovernorates.includes(gov);
          return (
            <div
              key={gov}
              className="flex items-center justify-between rounded-lg border bg-background px-3.5 py-3"
            >
              <Label htmlFor={`gov-${gov}`} className="cursor-pointer font-medium">
                {gov}
              </Label>
              <Switch
                id={`gov-${gov}`}
                checked={isEnabled}
                disabled={saving}
                onCheckedChange={(checked) => toggleGovernorate(gov, checked)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}