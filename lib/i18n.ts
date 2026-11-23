import type { AbstractIntlMessages } from "next-intl";

/** Subset of the messages for a NextIntlClientProvider: only what the client components below it read. */
export const pick = (messages: AbstractIntlMessages, namespaces: string[]) =>
  Object.fromEntries(namespaces.map((n) => [n, messages[n]])) as AbstractIntlMessages;
