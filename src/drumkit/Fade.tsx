import type { ReactNode } from 'react'

type FadeProps = {
  show: boolean
  className?: string
  children: ReactNode
}

/**
 * Brings its content from blurred to sharp over half a beat, and back again.
 * While hidden it's inert: no clicks, no focus, nothing read aloud.
 */
export default function Fade({ show, className = '', children }: FadeProps) {
  return (
    <div className={`dk-fade ${className}`} data-show={show} inert={!show}>
      {children}
    </div>
  )
}
