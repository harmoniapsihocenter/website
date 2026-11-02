import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { ArrowUp } from "@phosphor-icons/react/ssr";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { site } from "@/lib/content";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Harmonia Psihocenter - Centru de igienă mentală Cluj-Napoca",
    template: "%s | Harmonia Psihocenter",
  },
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: { siteName: site.name, locale: "ro_RO", type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ro" data-scroll-behavior="smooth" className={`${montserrat.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Marks JS as available before paint so GSAP start states can be set in CSS (see globals.css). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#continut"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
        >
          Sari la conținut
        </a>
        <Header />
        <main id="continut" className="flex-1">
          {children}
        </main>
        <Footer />
        {/* ponytail: plain #top anchor + CSS scroll-driven fade (globals.css), no JS. Browsers without scroll timelines just show it. */}
        <a
          href="#"
          data-to-top
          aria-label="Înapoi sus"
          className="fixed right-4 bottom-4 z-30 grid size-12 place-items-center rounded-full bg-olive text-white shadow-[0_8px_24px_-8px_rgb(44_50_21/0.5)] transition-colors hover:bg-olive-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive sm:right-6 sm:bottom-6"
        >
          <ArrowUp size={20} weight="bold" aria-hidden />
        </a>
      </body>
    </html>
  );
}
