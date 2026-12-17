import type React from "react";
import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import { AppWrapper } from "@/components/app-wrapper";
import { PlatformProvider } from "@/contexts/platform-context";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Made with App Studio",
  description:
    "نبض الخير: منصة إنسانية مصرية لاستقبال الحالات المحتاجة والتحقق منها بشرياً وإدارة المساعدات بشفافية.",
    generator: 'v0.app'
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f5c45",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} bg-background`}>
      <body className="font-sans antialiased">
        <AppWrapper>
          <PlatformProvider>{children}</PlatformProvider>
        </AppWrapper>
        <Toaster dir="rtl" position="top-center" />
      </body>
    </html>
  );
}
