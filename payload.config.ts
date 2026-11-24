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
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  admin: { user: Users.slug },
  collections: [Users, Media, Prices, Team, Services, Tests, Conditions, Faq, Locations, Legal],
  globals: [Site],
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
  localization: { locales: ["ro", "en", "hu"], defaultLocale: "ro", fallback: true },
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL } }),
  sharp,
});
