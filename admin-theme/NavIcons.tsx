import React from 'react'

const svgToMask = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg.trim())}")`

/** `posts` → `#nav-posts`, `global:header` → `#nav-global-header`. */
const selectorFor = (key: string) =>
  key.startsWith('global:') ? `#nav-global-${key.slice(7)}` : `#nav-${key}`

/**
 * Emits one mask rule per nav entry. The empty icon box itself lives in theme.css,
 * so entries without a configured icon keep their alignment.
 *
 * ponytail: a <style> tag instead of a custom Nav component — the default Nav gives
 * every link a stable `#nav-<slug>` id, so icons need no React at all.
 */
export const NavIcons: React.FC<{ icons?: Record<string, string> }> = ({ icons = {} }) => {
  const rules = Object.entries(icons)
    .map(
      ([key, svg]) =>
        `${selectorFor(key)} .nav__link-label::before{-webkit-mask-image:${svgToMask(svg)};mask-image:${svgToMask(svg)}}`,
    )
    .join('')

  if (!rules) return null

  return <style dangerouslySetInnerHTML={{ __html: rules }} />
}
