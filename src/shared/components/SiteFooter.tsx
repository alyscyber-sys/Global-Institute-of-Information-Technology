import React from 'react'
import { institution } from '../data/institution'
import { Crest } from './Crest'
import { Navigate } from '../navigation'

export function SiteFooter({ onNavigate }: { onNavigate?: Navigate }) {
  return (
    <footer className="bg-ink text-white/75">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <Crest inverted />
            <span className="font-serif text-lg font-semibold text-white">{institution.name}</span>
          </div>
          <p className="mt-4 text-sm">P.O. Box 7000, {institution.city}</p>
          <p className="mt-1 text-sm">{institution.phone}</p>
          <p className="mt-1 text-sm">{institution.email}</p>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <p className="text-sm font-semibold text-white">{c.title}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {c.links.map((l) => (
                <li key={l}>
                  <button onClick={() => onNavigate?.(c.title === 'Study' ? 'programmes' : c.title === 'University' ? 'about' : 'portal', l)} className="text-left hover:text-white">{l}</button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-4 py-5 text-xs sm:px-6">
          <span>© 2026 {institution.name}. Demonstration institution.</span>
          <span className="flex gap-4">
            <button onClick={() => onNavigate?.('policies', 'Privacy notice')} className="hover:text-white">Privacy notice</button>
            <button onClick={() => onNavigate?.('policies', 'Accessibility')} className="hover:text-white">Accessibility</button>
            <button onClick={() => onNavigate?.('contact', 'Data protection')} className="hover:text-white">Data protection requests</button>
          </span>
        </div>
      </div>
    </footer>
  )
}

const columns = [
  { title: 'Study', links: ['Undergraduate', 'Postgraduate', 'Diplomas & certificates', 'Fees & funding', 'Academic calendar'] },
  { title: 'University', links: ['About & history', 'Leadership & council', 'Colleges & schools', 'Policies & documents', 'Careers'] },
  { title: 'Services', links: ['Student portal', 'Staff portal', 'Library', 'Helpdesk', 'Contact directory'] },
]
