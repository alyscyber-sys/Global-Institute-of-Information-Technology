import React, { useState } from 'react'
import { Menu, Search, X } from 'lucide-react'
import { institution } from '../data/institution'
import { Crest } from './Crest'
import { Navigate, Route } from '../navigation'

type Props = {
  active?: string
  onNavigate?: Navigate
}

export function SiteHeader({ active = 'home', onNavigate }: Props) {
  const [open, setOpen] = useState(false)
  const links: { id: Route; label: string; to?: Route }[] = [
    { id: 'about', label: 'About' },
    { id: 'programmes', label: 'Programmes', to: 'programmes' },
    { id: 'admissions', label: 'Admissions' },
    { id: 'research', label: 'Research' },
    { id: 'news', label: 'News & events' },
    { id: 'contact', label: 'Contact' },
  ]
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
      <div className="hidden border-b border-line bg-brand text-[13px] text-white/85 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-end gap-6 px-6 py-1.5">
          <button onClick={() => onNavigate?.('portal')} className="hover:text-white">Students</button>
          <button onClick={() => onNavigate?.('portal')} className="hover:text-white">Staff</button>
          <button onClick={() => onNavigate?.('about', 'Alumni')} className="hover:text-white">Alumni</button>
          <button onClick={() => onNavigate?.('portal')} className="hover:text-white">Library</button>
          <button onClick={() => onNavigate?.('portal')} className="font-medium text-white hover:underline">
            Portal sign in
          </button>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3 sm:px-6">
        <button onClick={() => onNavigate?.('home')} className="flex items-center gap-3 text-left">
          <Crest />
          <span className="leading-tight">
            <span className="block font-serif text-base sm:text-lg font-semibold text-ink">{institution.name}</span>
            <span className="block text-xs text-muted">{institution.city}</span>
          </span>
        </button>
        <nav className="ml-auto hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => onNavigate?.(l.to ?? l.id)}
              className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                active === l.id ? 'text-brand' : 'text-ink/80 hover:bg-brand-soft hover:text-brand'
              }`}
            >
              {l.label}
            </button>
          ))}
          <button onClick={() => onNavigate?.('programmes')} aria-label="Search programmes" className="rounded-md p-2 text-ink/70 hover:bg-brand-soft hover:text-brand">
            <Search className="h-4 w-4" />
          </button>
          <button onClick={() => onNavigate?.('admissions')} className="ml-2 whitespace-nowrap rounded-md bg-gold px-4 py-2 text-sm font-semibold text-white hover:bg-gold/90">
            Apply now
          </button>
        </nav>
        <button
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
          className="ml-auto rounded-md p-2 text-ink lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-line bg-paper px-4 pb-4 lg:hidden">
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => {
                setOpen(false)
                onNavigate?.(l.to ?? l.id)
              }}
              className="block w-full border-b border-line py-3 text-left text-sm font-medium text-ink"
            >
              {l.label}
            </button>
          ))}
          <div className="mt-4 flex gap-3">
            <button onClick={() => onNavigate?.('admissions')} className="flex-1 rounded-md bg-gold py-2.5 text-sm font-semibold text-white">Apply now</button>
            <button
              onClick={() => onNavigate?.('portal')}
              className="flex-1 rounded-md border border-brand py-2.5 text-sm font-semibold text-brand"
            >
              Portal sign in
            </button>
          </div>
        </nav>
      )}
    </header>
  )
}
