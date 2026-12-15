import React, { useState } from 'react'
import { ArrowRight, Search } from 'lucide-react'
import { SiteHeader } from '../shared/components/SiteHeader'
import { SiteFooter } from '../shared/components/SiteFooter'
import { Navigate } from '../shared/navigation'
import { institution, news, events, programmes } from '../shared/data/institution'

type Props = Partial<typeof args> & {
  onNavigate?: Navigate
  onSearchProgrammes?: (query: string) => void
}

export default function Home(props: Props) {
  const { notice, showNotice, admissionsOpen, onNavigate, onSearchProgrammes } = { ...args, ...props }
  const [query, setQuery] = useState('')

  return (
    <div className="min-h-full bg-paper text-ink">
      {showNotice && (
        <div role="status" className="bg-gold-soft px-4 py-2 text-center text-sm text-ink">
          <span className="font-semibold">Notice · </span>
          {notice}
        </div>
      )}
      <SiteHeader active="home" onNavigate={onNavigate} />

      {/* Hero: who we are, and the two things most visitors come to do */}
      <section className="relative">
        <img src={HERO} alt="Students walking across the main campus" className="h-[520px] w-full object-cover sm:h-[560px]" />
        <div className="absolute inset-0 bg-ink/55" />
        <div className="absolute inset-0">
          <div className="mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-12 sm:px-6 sm:pb-16">
            <h1 className="max-w-3xl font-serif text-4xl font-semibold leading-[1.1] text-white sm:text-6xl">
              Knowledge that serves Uganda and the region.
            </h1>
            <p className="mt-4 max-w-xl text-base text-white/85 sm:text-lg">
              Explore {programmes.length} demonstration programmes across eight colleges. An original, configurable university experience.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                onSearchProgrammes?.(query)
                onNavigate?.('programmes')
              }}
              className="mt-8 flex w-full max-w-xl flex-col gap-2 sm:flex-row"
            >
              <label className="relative flex-1">
                <span className="sr-only">Search programmes</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search programmes, e.g. Nursing"
                  className="w-full rounded-md border-0 bg-white py-3 pl-10 pr-3 text-sm text-ink outline-none ring-2 ring-transparent focus:ring-gold"
                />
              </label>
              <button className="whitespace-nowrap rounded-md bg-gold px-5 py-3 text-sm font-semibold text-white hover:bg-gold/90">
                Find a programme
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Audience paths: a plain row of links, not tiles */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-line px-4 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:divide-x">
          {paths.map((p) => (
            <button
              key={p.title}
              onClick={() => p.to && onNavigate?.(p.to)}
              className="group flex items-start justify-between gap-4 py-5 text-left sm:px-5 lg:first:pl-0"
            >
              <span>
                <span className="block font-semibold text-ink group-hover:text-brand">{p.title}</span>
                <span className="mt-1 block text-sm text-muted">{p.body}</span>
              </span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand" />
            </button>
          ))}
        </div>
      </section>

      {/* Admissions: sequential, so a dated timeline */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="font-serif text-3xl font-semibold sm:text-4xl">August 2026 intake</h2>
            <p className="mt-3 max-w-md text-muted">
              {admissionsOpen
                ? 'Applications are open. Apply online, pay the application fee by mobile money or bank, and track your decision from your applicant account.'
                : 'Applications open on 1 April 2026. Create an applicant account now to be notified the moment they do.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => onNavigate?.('admissions')} className="whitespace-nowrap rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover">
                {admissionsOpen ? 'Start an application' : 'Create applicant account'}
              </button>
              <button onClick={() => onNavigate?.('programmes')} className="whitespace-nowrap rounded-md border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:border-brand">
                Entry requirements
              </button>
            </div>
          </div>
          <ol className="relative border-l border-line">
            {timeline.map((t) => (
              <li key={t.title} className="relative pb-7 pl-6 last:pb-0">
                <span className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ${t.done ? 'bg-brand' : 'border-2 border-brand bg-paper'}`} />
                <p className="text-sm font-medium text-gold">{t.date}</p>
                <p className="mt-0.5 font-semibold">{t.title}</p>
                <p className="mt-1 text-sm text-muted">{t.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Research feature */}
      <section className="bg-brand text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20">
          <img src={RESEARCH} alt="Researchers examining plant samples" className="aspect-[4/3] w-full rounded-lg object-cover" />
          <div>
            <h2 className="font-serif text-3xl font-semibold sm:text-4xl">Research with a field address</h2>
            <p className="mt-4 max-w-lg text-white/80">
              From soil health in the Lake Victoria basin to maternal-health systems in rural districts, our researchers work where the questions are.
            </p>
            <dl className="mt-8 grid max-w-md grid-cols-2 gap-6 border-t border-white/20 pt-6">
              <div>
                <dt className="text-sm text-white/70">Illustrative funding, 2025</dt>
                <dd className="mt-1 font-serif text-3xl font-semibold">USD 38m</dd>
              </div>
              <div>
                <dt className="text-sm text-white/70">Illustrative publications</dt>
                <dd className="mt-1 font-serif text-3xl font-semibold">2,140</dd>
              </div>
            </dl>
            <button onClick={() => onNavigate?.('research')} className="mt-8 inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-white underline-offset-4 hover:underline">
              Explore research centres <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* News + events */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <div className="flex items-baseline justify-between border-b border-ink pb-3">
              <h2 className="font-serif text-2xl font-semibold">News</h2>
              <button onClick={() => onNavigate?.('news')} className="text-sm font-medium text-brand hover:underline">All news</button>
            </div>
            <ul>
              {news.map((n) => (
                <li key={n.title} className="border-b border-line py-5">
                  <p className="text-xs text-muted">
                    <span className="font-semibold text-gold">{n.tag}</span> · {n.date}
                  </p>
                  <button onClick={() => onNavigate?.('news', n.title)} className="mt-1.5 block text-left font-serif text-xl font-semibold leading-snug hover:text-brand">{n.title}</button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="flex items-baseline justify-between border-b border-ink pb-3">
              <h2 className="font-serif text-2xl font-semibold">Events</h2>
              <button onClick={() => onNavigate?.('calendar')} className="text-sm font-medium text-brand hover:underline">Calendar</button>
            </div>
            <ul>
              {events.map((e) => (
                <li key={e.title} className="flex gap-4 border-b border-line py-5">
                  <div className="w-12 shrink-0 text-center">
                    <p className="font-serif text-2xl font-semibold leading-none text-brand">{e.day}</p>
                    <p className="mt-1 text-xs uppercase text-muted">{e.month}</p>
                  </div>
                  <div>
                    <p className="font-semibold leading-snug">{e.title}</p>
                    <p className="mt-1 text-sm text-muted">{e.place}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  )
}

export const args = {
  showNotice: true,
  notice: 'Semester II examination timetables are now published in the student portal.',
  admissionsOpen: false,
}

export const argTypes = {
  showNotice: { control: 'boolean' },
  notice: { control: 'text' },
  admissionsOpen: { control: 'boolean' },
}

const HERO = 'https://cdn.magicpatterns.com/patterns/generated-images/ba9b45ff-a547-40da-b842-bdf078f5c36f.jpg'
const RESEARCH = 'https://cdn.magicpatterns.com/patterns/generated-images/6ba6c07b-2a92-468c-9c56-a4df758b540e.jpg'

const paths: { title: string; body: string; to?: 'programmes' | 'portal' | 'research' }[] = [
  { title: 'Prospective students', body: 'Programmes, requirements and fees', to: 'programmes' },
  { title: 'Current students', body: 'Registration, results, fees', to: 'portal' },
  { title: 'Staff', body: 'Teaching, HR and staff services', to: 'portal' },
  { title: 'Partners & researchers', body: 'Collaborate, fund or visit', to: 'research' },
]

const timeline = [
  { date: '1 Apr 2026', title: 'Applications open', body: 'Government-sponsored and private entry, all levels.', done: false },
  { date: '30 Jun 2026', title: 'Application deadline', body: 'Supporting documents must be uploaded by this date.', done: false },
  { date: '20 Jul 2026', title: 'Admission lists published', body: 'Decisions appear in your applicant account and by SMS.', done: false },
  { date: '10 Aug 2026', title: 'Registration & orientation', body: 'Accept your offer, pay the first instalment and register.', done: false },
]

// Keep the institution import in use for tenants that override copy.
void institution
