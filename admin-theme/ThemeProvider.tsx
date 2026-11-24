import { Montserrat } from 'next/font/google'
import React from 'react'

import './theme.css'

const montserrat = Montserrat({ subsets: ['latin', 'latin-ext'] })

/** Carries theme.css into the admin bundle and points --font-body at Montserrat. */
export const ThemeProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <style>{`:root{--font-body:${montserrat.style.fontFamily},system-ui,sans-serif}`}</style>
    {children}
  </>
)
