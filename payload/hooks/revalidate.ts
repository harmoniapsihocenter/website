import { revalidateTag } from "next/cache.js";

const bust = (tag: string) => {
  try {
    revalidateTag(tag, { expire: 0 });
  } catch (e) {
    // outside a Next request (CLI/seed scripts) there is no cache to bust
    if (!(e instanceof Error && e.message.includes("static generation store missing"))) {
      console.error(`revalidateTag(${tag}) failed`, e);
    }
  }
};

export const revalidate = (tag: string) => ({
  afterChange: [
    ({ doc }: { doc: unknown }) => {
      bust(tag);
      return doc;
    },
  ],
  afterDelete: [
    ({ doc }: { doc: unknown }) => {
      bust(tag);
      return doc;
    },
  ],
});
