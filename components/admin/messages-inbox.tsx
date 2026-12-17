"use client";

import { toast } from "sonner";
import { CheckCheck, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePlatform } from "@/contexts/platform-context";
import { formatDateTime } from "@/lib/format";

export function MessagesInbox() {
  const { messages, handleMessage } = usePlatform();

  async function toggle(id: string, handled: boolean) {
    const result = await handleMessage(id, handled);
    if (!result.ok) toast.error(result.error);
  }

  if (messages.length === 0) {
    return (
      <p className="rounded-xl border bg-card p-6 text-center text-sm text-muted-foreground">
        لا توجد رسائل دعم بعد.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {messages.map((m) => (
        <li key={m.id} className="flex flex-col gap-2 rounded-xl border bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="flex items-center gap-2 font-bold">
                <Mail className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="truncate">{m.subject}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                <span dir="ltr">@{m.username}</span> · {formatDateTime(m.at)}
              </p>
            </div>
            <Button variant={m.handled ? "secondary" : "outline"} size="sm" onClick={() => toggle(m.id, !m.handled)}>
              <CheckCheck className="size-4" aria-hidden="true" />
              {m.handled ? "تمت المعالجة" : "تعليم كمعالَجة"}
            </Button>
          </div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.message}</p>
        </li>
      ))}
    </ul>
  );
}
