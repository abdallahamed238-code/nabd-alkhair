"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Search, UserX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePlatform } from "@/contexts/platform-context";
import { formatDate } from "@/lib/format";

export function UsersManager() {
  const { users, setUserBlocked } = usePlatform();
  const [query, setQuery] = useState("");

  const items = users.filter((u) => u.username.toLowerCase().includes(query.trim().toLowerCase()));

  async function toggle(uid: string, blocked: boolean) {
    const result = await setUserBlocked(uid, blocked);
    if (result.ok) toast.success(blocked ? "تم إيقاف المستخدم عن تقديم الطلبات" : "تمت إعادة تفعيل المستخدم");
    else toast.error(result.error);
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-muted-foreground">
        المستخدمون الذين دخلوا التطبيق بهوية Pi. الإيقاف يمنع تقديم طلبات جديدة فقط ويُسجَّل في سجل الإجراءات.
      </p>
      <div className="relative">
        <Search
          className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          dir="ltr"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث باسم مستخدم Pi"
          aria-label="بحث في المستخدمين"
          className="bg-card ps-9"
        />
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {items.length} مستخدم
      </p>
      {items.length === 0 ? (
        <p className="rounded-xl border bg-card p-6 text-center text-sm text-muted-foreground">
          لا يوجد مستخدمون بعد.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((u) => (
            <li key={u.uid} className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3">
              <div className="flex min-w-0 flex-col gap-1">
                <p className="truncate font-medium" dir="ltr">
                  @{u.username}
                </p>
                <p className="text-xs text-muted-foreground">
                  آخر دخول {formatDate(u.lastSeen)} · {u.requestCount} طلب
                </p>
                {u.blocked && (
                  <Badge variant="destructive" className="w-fit">
                    موقوف
                  </Badge>
                )}
              </div>
              <Button variant="outline" size="sm" onClick={() => toggle(u.uid, !u.blocked)}>
                <UserX className="size-4" aria-hidden="true" />
                {u.blocked ? "إعادة تفعيل" : "إيقاف"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
