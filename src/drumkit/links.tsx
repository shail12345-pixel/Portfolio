import type { ReactNode } from 'react'

export function ClassicLink({ children }: { children: ReactNode }) {
  return (
    <a className="dk-link" href="/classic">
      {children}
    </a>
  )
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="dk-link" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}
