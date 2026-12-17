import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import sharp from "sharp";
import { Users } from "./payload/collections/users.ts";
import { Prices } from "./payload/collections/prices.ts";
import { Team } from "./payload/collections/team.ts";
import { Services } from "./payload/collections/services.ts";
import { Tests } from "./payload/collections/tests.ts";
import { Conditions } from "./payload/collections/conditions.ts";
import { Faq } from "./payload/collections/faq.ts";
import { Locations } from "./payload/collections/locations.ts";
import { Legal } from "./payload/collections/legal.ts";
import { Media } from "./payload/collections/media.ts";
import { Site } from "./payload/globals/site.ts";
import { BookingRequests } from "./payload/collections/booking-requests.ts";
import { ro } from "@payloadcms/translations/languages/ro";
import { en } from "@payloadcms/translations/languages/en";
import { hu } from "@payloadcms/translations/languages/hu";
import { adminTheme } from "./admin-theme/index.ts";
import { navIcons } from "./admin-theme/icons.ts";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { nodemailerAdapter } from "@payloadcms/email-nodemailer";
import { resendAdapter } from "@payloadcms/email-resend";
import { logTransport } from "./payload/email.ts";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: { titleSuffix: " | Harmonia Admin", icons: [{ url: "/brand/mark.svg" }] },
    components: { beforeDashboard: ["/payload/admin/booking-dashboard#BookingDashboard"] },
  },
  i18n: { supportedLanguages: { ro, en, hu }, fallbackLanguage: "ro" },
  collections: [BookingRequests, Services, Tests, Conditions, Faq, Team, Prices, Locations, Legal, Media, Users],
  globals: [Site],
  // Real delivery via Resend when RESEND_API_KEY is set; without it (local dev) mails only go to the log.
  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY,
        defaultFromAddress: "no-reply@harmoniapsihocenter.ro",
        defaultFromName: "Harmonia Psihocenter",
      })
    : nodemailerAdapter({
        defaultFromAddress: "no-reply@harmoniapsihocenter.ro",
        defaultFromName: "Harmonia Psihocenter",
        transport: logTransport,
        skipVerify: true, // the log transport has nothing to verify
      }),
  plugins: [
    adminTheme({
      icons: {
        users: navIcons.users,
        media: navIcons.image,
        prices: navIcons.tag,
        team: navIcons.users,
        services: navIcons.briefcase,
        tests: navIcons.page,
        conditions: navIcons.alert,
        faq: navIcons.inbox,
        locations: navIcons.map,
        legal: navIcons.page,
        "global:site": navIcons.settings,
        "booking-requests": navIcons.inbox,
      },
      footerLinks: [{ href: "/", icon: navIcons.globe, label: "Vezi site-ul" }],
    }),
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      // Public Blob URLs: no Function + DB query per image request.
      collections: { media: { disablePayloadAccessControl: true } },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
  localization: { locales: ["ro", "en", "hu"], defaultLocale: "ro", fallback: true },
  secret:
    process.env.PAYLOAD_SECRET ??
    (() => {
      throw new Error("PAYLOAD_SECRET is not set");
    })(),
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL } }),
  sharp,
});
