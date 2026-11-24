import React from 'react'

/** Full logo. Nav is dark (white lockup); login is light (colour lockup). theme.css picks one. */
export const Logo: React.FC = () => (
  <>
    <img className="prisma-logo prisma-logo--on-dark" src="/brand/logo-white.svg" alt="Harmonia Psihocenter" />
    <img className="prisma-logo prisma-logo--on-light" src="/brand/logo.svg" alt="Harmonia Psihocenter" />
  </>
)
