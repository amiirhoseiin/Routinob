import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/store-shell";
import "@fontsource-variable/vazirmatn/wght.css";
import "@fontsource-variable/cormorant/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "روتینوب | انتخاب هوشمند محصولات زیبایی",
    template: "%s | روتینوب",
  },
  description:
    "فروشگاه و راهنمای هوشمند انتخاب محصولات زیبایی و مراقبت شخصی، متناسب با نیاز و بودجه شما",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className="h-full antialiased"
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <a href="#main-content" className="skip-link">
          رفتن به محتوای اصلی
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
