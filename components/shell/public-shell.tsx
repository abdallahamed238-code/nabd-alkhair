"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import {
  BarChart3,
  Bell,
  Check,
  Copy,
  Download,
  FilePlus2,
  HeartHandshake,
  HeartPulse,
  Home,
  QrCode,
  Share2,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePlatform } from "@/contexts/platform-context";
import { APP_URL } from "@/lib/platform-config";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/cases", label: "الحالات", icon: HeartHandshake },
  { href: "/apply", label: "طلب مساعدة", icon: FilePlus2 },
  { href: "/reports", label: "التقارير", icon: BarChart3 },
  { href: "/my-requests", label: "طلباتي", icon: UserRound },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function PublicShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { unreadCount } = usePlatform();
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const qrWrapRef = useRef<HTMLDivElement>(null);

  const shareUrl = APP_URL || "https://apphc0047.pinet.com";

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("تم نسخ رابط التطبيق");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("تعذّر النسخ تلقائياً، انسخ الرابط يدوياً من الخانة");
    }
  }

  async function handleNativeShare() {
    const shareData = {
      title: "نبض الخير – Pi Pulse of Good",
      text: "منصة نبض الخير للعمل الخيري داخل مصر على شبكة Pi. يُفتح الرابط عبر متصفح Pi Browser:",
      url: shareUrl,
    };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // user cancelled
      }
    }
    handleCopy();
  }

  function handleDownloadQr() {
    const svg = qrWrapRef.current?.querySelector("svg");
    if (!svg) {
      toast.error("تعذّر تجهيز صورة الباركود");
      return;
    }

    const svgData = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      const padding = 24;
      const size = 210 + padding * 2;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, padding, padding, 210, 210);
      URL.revokeObjectURL(url);

      const cx = size / 2;
      const cy = size / 2;
      const radius = 28;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#0f5c45";
      ctx.stroke();

      ctx.fillStyle = "#0f5c45";
      ctx.font = "bold 22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Pi", cx, cy + 1);

      const link = document.createElement("a");
      link.download = "nabd-alkhair-pi-qr.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      toast.success("تم حفظ صورة الباركود");
    };
    img.src = url;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b-2 border-accent bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <HeartPulse className="size-5" aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-bold">نبض الخير</span>
              <span className="text-xs text-primary-foreground/75">Pi Pulse of Good</span>
            </span>
          </Link>
 <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-primary-foreground/10",
                  isActive(pathname, item.href) && "bg-primary-foreground/15",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              aria-label="مشاركة التطبيق والباركود"
              title="مشاركة التطبيق والباركود"
              className="flex size-10 items-center justify-center rounded-full bg-primary-foreground/10 transition-colors hover:bg-primary-foreground/20"
            >
              <QrCode className="size-5" aria-hidden="true" />
            </button>

            <Link
              href="/notifications"
              aria-label={
                unreadCount > 0 ? `الإشعارات، لديك ${unreadCount} إشعار جديد` : "الإشعارات"
              }
              className="relative flex size-10 items-center justify-center rounded-full bg-primary-foreground/10 transition-colors hover:bg-primary-foreground/20"
            >
              <Bell className="size-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -end-1 flex size-5 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                  {unreadCount}
                </span>
              )}
            </Link>
          </div>
        </div>
        <p className="bg-accent px-4 py-1.5 text-center text-xs font-medium text-accent-foreground">
          التبرعات والمدفوعات والصرف مغلقة حالياً ولا تُنفَّذ أي معاملات Pi
        </p>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-6 md:pb-12">
        {children}
      </main>

      <footer className="hidden border-t bg-card md:block">
        <FooterLinks />
      </footer>

      <nav
        aria-label="التنقل السفلي"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-card md:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-medium",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <item.icon
                    className={cn("size-5", active && "stroke-[2.5]")}
                    aria-hidden="true"
                  />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-start">
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="size-5 text-primary" aria-hidden="true" />
              مشاركة تطبيق نبض الخير
            </DialogTitle>
            <DialogDescription>
              امسح الباركود بكاميرا الهاتف أو انسخ الرابط لمشاركته. يُفتح التطبيق عبر متصفح Pi Browser.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center gap-4 py-2">
            <div
              ref={qrWrapRef}
              className="relative flex items-center justify-center rounded-2xl border-2 border-primary/20 bg-white p-4 shadow-sm"
            >
              <QRCodeSVG
                value={shareUrl}
                size={210}
                level="H"
                fgColor="#0f5c45"
                bgColor="#ffffff"
              />
              <span
                dir="ltr"
                className="pointer-events-none absolute flex size-12 items-center justify-center rounded-full border-2 border-primary bg-white text-base font-extrabold text-primary shadow-sm"
              >
                Pi
              </span>
            </div>

            <div className="flex w-full items-center gap-2 rounded-lg border bg-muted/50 px-3 py-2">
              <span dir="ltr" className="flex-1 truncate text-xs font-medium text-foreground">
                {shareUrl}
              </span>
              <Button type="button" size="sm" variant="secondary" onClick={handleCopy}>
                {copied ? <Check className="size-4 text-primary" /> : <Copy className="size-4" />}
                {copied ? "تم النسخ" : "نسخ"}
              </Button>
            </div>

            <div className="grid w-full grid-cols-2 gap-2">
              <Button type="button" onClick={handleNativeShare} className="w-full">
                <Share2 className="size-4" aria-hidden="true" />
                مشاركة الرابط
              </Button>
              <Button type="button" variant="outline" onClick={handleDownloadQr} className="w-full">
                <Download className="size-4" aria-hidden="true" />
                حفظ الباركود
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function FooterLinks({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 py-6 text-sm text-muted-foreground",
        className,
      )}
    >
      <Link href="/about" className="py-2 hover:text-primary">
        من نحن
      </Link>
      <Link href="/how-it-works" className="py-2 hover:text-primary">
        كيف تعمل المنصة
      </Link>
      <Link href="/faq" className="py-2 hover:text-primary">
        الأسئلة الشائعة
      </Link>
      <Link href="/fund" className="py-2 hover:text-primary">
        الصندوق العام
      </Link>
      <Link href="/privacy" className="py-2 hover:text-primary">
        سياسة الخصوصية
      </Link>
      <Link href="/terms" className="py-2 hover:text-primary">
        شروط الاستخدام
      </Link>
      <Link href="/contact" className="py-2 hover:text-primary">
        الدعم والتواصل
      </Link>
      <Link href="/admin" className="py-2 hover:text-primary">
        دخول الإدارة
      </Link>
    </div>
  );
}