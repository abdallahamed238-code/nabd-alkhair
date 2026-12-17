"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { ConnectionNotice } from "@/components/platform/connection-notice";
import { usePlatform } from "@/contexts/platform-context";

export function ContactForm() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const { sendMessage, connection } = usePlatform();

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (subject.trim().length < 3 || message.trim().length < 10) {
      setError("أدخل موضوعاً ورسالة واضحة (١٠ أحرف على الأقل).");
      return;
    }
    setError("");
    setSending(true);
    const result = await sendMessage(subject, message);
    setSending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSent(true);
    toast.success("وصلت رسالتك إلى فريق الدعم");
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-8 text-center">
        <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
        <h2 className="font-bold">شكراً لتواصلك</h2>
        <p className="text-sm text-muted-foreground">
          وصلت رسالتك إلى صندوق الدعم لدى المؤسس. يتم الرد عبر المتطوعين داخل المنصة، ولا نعد بوقت محدد للرد.
        </p>
        <Button
          variant="outline"
          onClick={() => {
            setSent(false);
            setSubject("");
            setMessage("");
          }}
        >
          إرسال رسالة أخرى
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-xl border bg-card p-5" noValidate>
      <div className="flex flex-col gap-2">
        <Label htmlFor="subject">الموضوع</Label>
        <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="message">الرسالة</Label>
        <Textarea id="message" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={sending || connection !== "ok"}>
        {sending && <Spinner />}
        إرسال
      </Button>
      {connection !== "ok" && <ConnectionNotice />}
    </form>
  );
}
