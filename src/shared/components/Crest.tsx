import React from 'react'

/** Placeholder institutional mark: an original monogram, replaceable per tenant. */
export function Crest({ size = 40, inverted = false }: { size?: number; inverted?: boolean }) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`grid shrink-0 place-items-center rounded-md font-serif font-bold ${
        inverted ? 'bg-white text-brand' : 'bg-brand text-white'
      }`}
    >
      <span style={{ fontSize: size * 0.38 }}>VH</span>
    </span>
  )
}
