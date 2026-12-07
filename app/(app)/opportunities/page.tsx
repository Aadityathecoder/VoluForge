import type { Metadata } from 'next'
import Link from 'next/link'
import { X } from 'lucide-react'
import { requireViewer } from '@/lib/viewer'
import { opportunities } from '@/lib/data'
import { Notice } from '@/components/Notice'
import { fmtDate, fmtTime, plural } from '@/lib/format'
import { activeFilters, discoveryHref, discoveryView, filterChoices, parseDiscoveryFilters, type QueryParams } from '@/lib/opportunityFilters'

export const metadata: Metadata = { title: 'Volunteer opportunities' }
export default async function Opportunities({ searchParams }: { searchParams: Promise<QueryParams> }) {
  await requireViewer('student')
  const filters = parseDiscoveryFilters(await searchParams)
  const { rows, error } = await opportunities()
  const { causes, skills, selected } = filterChoices(rows, filters)
  const view = discoveryView(rows, Boolean(error), filters)
  const active = activeFilters(filters)
  return (
    <div>
      <h1 className="h-page">Volunteer opportunities</h1>
      <p className="mt-2 text-ink/70">One-off shifts and projects from verified community organizations.</p>
      <form className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_11rem_11rem_10rem_auto]" role="search">
        <label htmlFor="q" className="sr-only">Search</label>
        <input id="q" name="q" defaultValue={filters.q} maxLength={100} placeholder="Search by title, organization, place or skill" className="field sm:col-span-2 lg:col-span-1" />
        <label htmlFor="cause" className="sr-only">Cause</label>
        <select id="cause" name="cause" defaultValue={selected.cause} className="field"><option value="">All causes</option>{causes.map(c => <option key={c}>{c}</option>)}</select>
        <label htmlFor="skill" className="sr-only">Skill</label>
        <select id="skill" name="skill" defaultValue={selected.skill} className="field"><option value="">All skills</option>{skills.map(s => <option key={s}>{s}</option>)}</select>
        <label htmlFor="mode" className="sr-only">Remote or in person</label>
        <select id="mode" name="mode" defaultValue={filters.mode} className="field"><option value="">Remote and in person</option><option value="remote">Remote</option><option value="in-person">In person</option></select>
        <button className="btn-primary">Search</button>
      </form>
      {active.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <ul aria-label="Active filters" className="flex flex-wrap gap-2">
            {active.map(f => (
              <li key={f.key}>
                <Link href={f.removeHref} aria-label={`Remove ${f.label} filter: ${f.value}`} className="tag gap-1.5 bg-soft py-1.5 text-ink hover:bg-line">
                  {f.label}: {f.value}<X aria-hidden className="h-3.5 w-3.5" />
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/opportunities" className="link text-sm">Reset all</Link>
        </div>
      )}
      {view.state === 'failed' ? (
        <div className="mt-6 space-y-3">
          <Notice tone="error">We couldn&apos;t load opportunities right now. Your filters are still set.</Notice>
          {/* A plain link forces a fresh server render; a client-side Link to the same URL may reuse the failed result. */}
          <a href={discoveryHref(filters)} className="btn-quiet btn-sm">Try again</a>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-muted">{plural(view.list.length, 'opportunity', 'opportunities')}</p>
          {view.state === 'results' ? (
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {view.list.map(o => (
                <li key={o.id}>
                  <Link href={`/opportunities/${o.id}`} className="grid gap-2 py-5 hover:bg-paper sm:grid-cols-[140px_1fr_auto] sm:gap-6 sm:px-3">
                    <div className="text-sm"><p className="font-semibold">{fmtDate(o.starts_at, { weekday: 'short', month: 'short', day: 'numeric' })}</p><p className="text-muted">{fmtTime(o.starts_at)}</p></div>
                    <div className="min-w-0"><p className="text-sm text-muted">{o.organization} · {o.category}</p><p className="mt-0.5 text-lg font-semibold leading-snug">{o.title}</p><p className="mt-1 text-sm text-ink/70">{o.remote ? 'Online' : o.location || 'In person'}</p></div>
                    <p className="self-center text-sm">{o.spots_left > 0 ? <><b className="font-semibold">{o.spots_left}</b> spots left</> : <span className="text-muted">Full</span>}</p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="panel mt-3 p-6 text-ink/75">
              {active.length
                ? <>Nothing matches these filters. Remove one above or <Link href="/opportunities" className="link">reset all filters</Link>.</>
                : 'There are no open opportunities right now. Check back soon.'}
            </div>
          )}
        </>
      )}
    </div>
  )
}
