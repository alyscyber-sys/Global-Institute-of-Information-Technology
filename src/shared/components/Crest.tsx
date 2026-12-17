import React from 'react'

/** Official GIIT logo artwork, used consistently across the public website and portals. */
export function Crest({ size = 40 }: { size?: number; inverted?: boolean }) {
  return (
    <img
      src="/images/giit-logo-source.jpg"
      alt="Global Institute of Information Technology"
      className="giit-logo block h-auto shrink-0 object-contain"
      style={{ height: size, width: 'auto', maxWidth: 'min(100%, 360px)' }}
      loading="eager"
    />
  )
}
