"use client";

import type { ComponentProps, SyntheticEvent } from "react";
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

const { Link: IntlLink, useRouter } = createNavigation(routing);

type Props = ComponentProps<typeof IntlLink>;
type Href = Parameters<ReturnType<typeof useRouter>["prefetch"]>[0];

/**
 * Free-tier: no prefetch when a link scrolls into view; prefetch on intent (hover, focus, touch) instead.
 * `prefetch={false}` alone would also kill hover prefetch in the App Router.
 */
export function Link({ prefetch, onMouseEnter, onFocus, onTouchStart, ...props }: Props) {
  const router = useRouter();
  const warm = <E extends SyntheticEvent>(own?: (e: E) => void) => (e: E) => {
    if (prefetch !== false) router.prefetch(props.href as Href);
    own?.(e);
  };
  return (
    <IntlLink
      {...props}
      prefetch={prefetch ?? false}
      onMouseEnter={warm(onMouseEnter)}
      onFocus={warm(onFocus)}
      onTouchStart={warm(onTouchStart)}
    />
  );
}
