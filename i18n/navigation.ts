import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
// Prefetches on hover/focus/touch only (free-tier usage); same props as next-intl's Link.
export { Link } from "./link";
