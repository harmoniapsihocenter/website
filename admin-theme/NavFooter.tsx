import React from 'react'

type Link = { href: string; icon: string; label: string }

/** Icon links pinned under the nav — contact/site shortcuts. */
export const NavFooter: React.FC<{ links?: Link[] }> = ({ links = [] }) => {
  if (!links.length) return null

  return (
    <div className="prisma-nav-footer">
      {links.map(({ href, icon, label }) => (
        <a
          key={href}
          href={href}
          title={label}
          aria-label={label}
          rel="noreferrer"
          target={href.startsWith('http') ? '_blank' : undefined}
          dangerouslySetInnerHTML={{ __html: icon }}
        />
      ))}
    </div>
  )
}
