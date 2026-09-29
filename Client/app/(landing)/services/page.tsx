import type { Metadata } from 'next';
import Link from 'next/link';
import { Corners } from '@/components/Corners';
import { Reveal } from '@/components/Reveal';
import { CardGrid, CtaBand, InfoCard, PageHero, SectionHead, muted } from '@/components/ui';

export const metadata: Metadata = { title: 'Services' };

const services = [
  {
    title: 'Web & product design',
    body: 'FerraPOS is our own front door for this — a point-of-sale interface simple enough for a shop owner to run from day one, on web and mobile alike.',
    items: ['Product & POS interface design', 'Internal portals & dashboards', 'Client-facing restricted views'],
  },
  {
    title: 'Software engineering',
    body: 'FerraPOS again: M-Pesa STK push under the hood, offline-first sync that catches up the moment connection returns, and a PostgreSQL store behind every transaction.',
    items: ['Payment & billing engines', 'Offline-first sync architecture', 'API design & integration'],
  },
  {
    title: 'AI systems',
    body: 'Astra, our AI layer inside FerraPOS, watches sales and stock patterns to flag what a busy shop owner might miss — before it becomes a shortage or a bad debt.',
    items: ['Predictive stock & reorder alerts', 'Sales & credit-risk insights', 'Workflow automation'],
  },
  {
    title: 'Custom systems',
    body: 'JayKia is one of ours: a transport platform that gets travellers arriving at airports and railway stations to their booked stay or destination, arranged ahead and waiting on arrival. We build ERP systems and plenty more in this vein, across genres.',
    items: ['Transport & logistics platforms (JayKia)', 'ERP builds', 'One-off automations & legacy replacements'],
  },
  {
    title: 'Data & analytics',
    body: 'FerraPOS runs on Railway for the cloud resilience a growing shop needs, and every client gets their own Client page to check their numbers directly — no waiting on a report.',
    items: ['Cloud infrastructure on Railway', 'Client-facing reporting pages', 'Real-time P&L & inventory analytics'],
  },
  {
    title: 'Systems integration',
    body: "FerraPOS ties M-Pesa's Daraja API, multi-branch inventory, and staff permissions into one subscription — the same integration work we bring to every client's stack.",
    items: ['Legacy ERP migration', 'Payment & subscription systems', 'Role-based access control'],
  },
];

const process = [
  { title: '01 · Discover', body: 'We map the decisions the system needs to support before we sketch a single screen.' },
  { title: '02 · Design', body: 'Interfaces and data models take shape together, reviewed against real scenarios.' },
  { title: '03 · Build', body: 'Shipped in reviewable slices, against production-shaped data from day one.' },
  { title: '04 · Support', body: "We stay on for the fixes and the next phase — most engagements aren't one-and-done." },
];

export default function ServicesPage() {
  return (
    <div className="container">
      <PageHero eyebrow="Services" title="What we build, end to end." lead="Six capabilities that cover the whole stack — pick one, or hand us the entire rebuild." />

      <Reveal style={{ padding: '0 0 64px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {services.map((s, i) => (
            <div
              key={s.title}
              className="frame"
              style={{ boxShadow: '0 4px 16px rgba(43,43,45,.10)', padding: 32, display: 'flex', flexDirection: i % 2 ? 'row-reverse' : 'row', flexWrap: 'wrap', alignItems: 'center', gap: 36 }}
            >
              <Corners />
              <div style={{ flex: '1 1 200px', minWidth: 180, textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignSelf: 'stretch' }}>
                <span className="eyebrow" style={{ marginBottom: 6 }}>{String(i + 1).padStart(2, '0')}</span>
                <h3 style={{ fontSize: 22, letterSpacing: '.02em', textTransform: 'uppercase' }}>{s.title}</h3>
              </div>
              <div style={{ flex: '2 1 320px', minWidth: 0 }}>
                <p style={{ fontSize: 14, lineHeight: 1.6, color: muted(0.8), margin: '0 0 12px' }}>{s.body}</p>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.8, color: muted(0.8) }}>
                  {s.items.map((it) => <li key={it}>{it}</li>)}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal style={{ padding: '16px 0 64px' }}>
        <SectionHead label="How it runs" />
        <CardGrid>{process.map((p) => <InfoCard key={p.title} {...p} />)}</CardGrid>
      </Reveal>

      <CtaBand
        title="Not sure which of these you need?"
        body="Most engagements start with a conversation, not a proposal."
        action={<Link href="/contact" className="btn btn-primary">Start a project</Link>}
      />
    </div>
  );
}
