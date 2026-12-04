import type { Metadata } from "next";
import { Gelasio, Montserrat } from "next/font/google";
import { ArrowUp } from "@phosphor-icons/react/ssr";
import { GoogleTagManager } from "@next/third-parties/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { A11yWidget } from "@/components/a11y-widget";
import { a11yInitScript } from "@/lib/a11y";
import { getSite } from "@/lib/content";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { pick } from "@/lib/i18n";
import { routing } from "@/i18n/routing";
import "../globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "latin-ext"],
});

// Headings: Scotch Text from the client's Adobe Fonts kit (pyw0nyh, 400/700, linked in <head>). It has no ă ș ț ő ű,
// so Gelasio (closest free Scotch-style serif) supplies just those glyphs; only its latin-ext file is preloaded.
const gelasio = Gelasio({ variable: "--font-gelasio", subsets: ["latin-ext"] });

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export async function generateMetadata(): Promise<Metadata> {
  const [t, site] = await Promise.all([getTranslations("Meta.Home"), getSite()]);
  return {
    metadataBase: new URL(site.url),
    title: { default: t("title"), template: "%s | Harmonia Psihocenter" },
    icons: {
      icon: [
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: "/apple-touch-icon.png",
    },
    openGraph: { siteName: site.name, type: "website" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("Layout");
  return (
    <html lang={locale} data-scroll-behavior="smooth" className={`${montserrat.variable} ${gelasio.variable} antialiased`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
        <link rel="stylesheet" href="https://use.typekit.net/pyw0nyh.css" />
        {/* Marks JS as available before paint so GSAP start states can be set in CSS (see globals.css). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* Saved accessibility settings (components/a11y-widget.tsx) apply before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: a11yInitScript }} />
        {/* Consent Mode v2: all denied before GTM loads. CookieScript (loaded by the GTM container) asks and sends the update. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500})",
          }}
        />
        {/* Flower loader: lifts on window load, but not before the flower has opened (~2.2s from navigation start). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){function h(){setTimeout(function(){document.documentElement.classList.add('is-loaded')},Math.max(0,2200-performance.now()))}document.readyState==='complete'?h():addEventListener('load',h)})()",
          }}
        />
      </head>
      {/* Container from the old site; loads after hydration via next/script. */}
      <GoogleTagManager gtmId="GTM-KT5VXFTW" />
      <body className="flex min-h-dvh flex-col">
        {/* Locale + only the namespaces of site-wide client components (a11y widget, mobile menu, language switcher). */}
        <NextIntlClientProvider locale={locale} messages={pick(await getMessages(), ["A11y", "Menu", "Lang"])}>
        <a
          href="#continut"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
        >
          {t("skip")}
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
          aria-label={t("toTop")}
          className="fab"
        >
          <ArrowUp size={20} weight="bold" aria-hidden />
        </a>
        <A11yWidget />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
