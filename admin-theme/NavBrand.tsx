import type { Payload } from 'payload'

import React from 'react'

import { Logo } from './Logo'

/**
 * The wordmark at the top of the nav. Payload only renders `graphics.Icon` in the
 * app header, so the sidebar brand is its own `beforeNavLinks` entry.
 */
export const NavBrand: React.FC<{ payload?: Payload }> = ({ payload }) => (
  <a className="prisma-nav-brand" href={payload?.config?.routes?.admin ?? '/admin'}>
    <Logo />
  </a>
)
