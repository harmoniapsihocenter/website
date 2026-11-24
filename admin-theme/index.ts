import type { Config, Plugin } from 'payload'

export type AdminThemeOptions = {
  /**
   * Nav icons, keyed by collection slug (`posts`) or `global:<slug>` for globals.
   * The value is a raw inline SVG string — it is rendered as a CSS mask, so its
   * own fill/stroke colours are ignored and it inherits the nav link colour.
   */
  icons?: Record<string, string>
  /** Icon links pinned to the bottom of the nav. `icon` is a raw inline SVG string. */
  footerLinks?: { href: string; icon: string; label: string }[]
}

/**
 * Prisma admin skin. Portable across Payload 3 projects: copy this folder,
 * add `adminTheme({ … })` to `plugins`, run `payload generate:importmap`.
 *
 * Everything here is additive — existing component slots are preserved.
 */
export const adminTheme =
  ({ footerLinks = [], icons = {} }: AdminThemeOptions = {}): Plugin =>
  (config: Config): Config => ({
    ...config,
    admin: {
      ...config.admin,
      // The design is a light one; without this the user's dark-mode preference
      // fights the palette below. A project can still force its own value.
      theme: config.admin?.theme ?? 'light',
      components: {
        ...config.admin?.components,
        graphics: {
          Icon: '/admin-theme/Icon#Icon',
          Logo: '/admin-theme/Logo#Logo',
          ...config.admin?.components?.graphics,
        },
        // The provider is what pulls theme.css into the admin bundle — Payload 3
        // has no `admin.css` config option, so the stylesheet travels with a component.
        providers: [
          '/admin-theme/ThemeProvider#ThemeProvider',
          ...(config.admin?.components?.providers ?? []),
        ],
        beforeNav: [
          ...(config.admin?.components?.beforeNav ?? []),
          { path: '/admin-theme/NavIcons#NavIcons', clientProps: { icons } },
        ],
        beforeNavLinks: [
          '/admin-theme/NavBrand#NavBrand',
          ...(config.admin?.components?.beforeNavLinks ?? []),
        ],
        afterNav: [
          ...(config.admin?.components?.afterNav ?? []),
          { path: '/admin-theme/NavFooter#NavFooter', clientProps: { links: footerLinks } },
        ],
      },
    },
  })
