"use client";

import { useEffect, useState } from "react";
import { Download, ExternalLink, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { fetchDocumentBlob } from "@/lib/platform-api";
import { formatFileSize } from "@/lib/format";
import type { DocumentMeta } from "@/lib/types";

export function DocumentList({ documents }: { documents: DocumentMeta[] }) {
  const [open, setOpen] = useState<DocumentMeta | null>(null);
  return (
    <>
      <ul className="flex flex-col gap-2">
        {documents.map((doc) => (
          <li key={doc.id}>
            <button
              type="button"
              onClick={() => setOpen(doc)}
              className="flex min-h-11 w-full items-center gap-2 rounded-lg bg-muted px-3 py-2 text-start text-sm hover:bg-secondary"
            >
              <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="flex-1 truncate">{doc.name}</span>
              <span className="text-xs text-muted-foreground">{formatFileSize(doc.size)}</span>
            </button>
          </li>
        ))}
      </ul>
      <DocumentViewer doc={open} onClose={() => setOpen(null)} />
    </>
  );
}

export function DocumentViewer({ doc, onClose }: { doc: DocumentMeta | null; onClose: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!doc) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    setUrl(null);
    setError("");
    fetchDocumentBlob(doc.id)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => !cancelled && setError("تعذّر فتح المستند. تحقق من صلاحيتك أو حاول لاحقاً."));
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [doc]);

  return (
    <Dialog open={doc !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="text-start">
          <DialogTitle className="truncate">{doc?.name}</DialogTitle>
          <DialogDescription>معاينة آمنة داخل التطبيق. يُسجَّل فتح المستند في سجل الإجراءات.</DialogDescription>
        </DialogHeader>
        {error && (
          <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </p>
        )}
        {!url && !error && (
          <div className="flex justify-center py-10">
            <Spinner className="size-6" />
          </div>
        )}
        {url && doc && doc.mime.startsWith("image/") && (
          <div className="flex flex-col gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={doc.name} className="max-h-[65dvh] w-full rounded-lg object-contain" />
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <a href={url} download={doc.name}>
                  <Download className="size-4" aria-hidden="true" />
                  تنزيل الصورة
                </a>
              </Button>
            </div>
          </div>
        )}
        {url && doc && doc.mime === "application/pdf" && (
          <div className="flex flex-col gap-3">
            <div className="rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed text-muted-foreground">
              تم تجهيز ملف PDF بنجاح. يمكنك فتحه للمعاينة أو تنزيله على جهازك مباشرة من الأزرار بالأسفل:
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm">
                <a href={url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-4" aria-hidden="true" />
                  فتح ملف PDF
                </a>
              </Button>
              <Button asChild variant="outline" size="sm">
                <a href={url} download={doc.name}>
                  <Download className="size-4" aria-hidden="true" />
                  تنزيل الملف
                </a>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
