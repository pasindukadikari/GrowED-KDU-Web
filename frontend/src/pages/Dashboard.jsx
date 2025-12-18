import React from 'react'
import Section from '../components/Section.jsx'

const metrics = [
  {
    label: 'Overall attendance',
    value: '92%',
    change: '+4.2%',
    changeTone: 'text-emerald-500',
    subcopy: 'Vs last month',
  },
  {
    label: 'Active alerts',
    value: '12',
    change: '-3',
    changeTone: 'text-emerald-500',
    subcopy: 'Resolved this week',
  },
  {
    label: 'Upcoming sessions',
    value: '8',
    change: '+2',
    changeTone: 'text-indigo-500',
    subcopy: 'Next 7 days',
  },
  {
    label: 'Outstanding approvals',
    value: '4',
    change: '-1',
    changeTone: 'text-emerald-500',
    subcopy: 'Waiting on admin',
  },
]

const quickActions = [
  {
    title: 'Import attendance',
    description: 'Upload CSV or sync from Google Sheets to refresh insights.',
    href: '/admin/attendance',
  },
  {
    title: 'Talk to counsellor',
    description: 'Escalate wellbeing concerns to the student support team.',
    href: '/dashboard#support',
  },
  {
    title: 'Send intake update',
    description: 'Broadcast announcements to lecturers or students instantly.',
    href: '/dashboard#announcements',
  },
]

const upcoming = [
  {
    title: 'Computing Intake 42 • Attendance review',
    time: 'Today · 2:00 PM',
    owner: 'Admin • Kokila Dissanayake',
  },
  {
    title: 'Early warning call-outs',
    time: 'Tomorrow · 9:30 AM',
    owner: 'Counsellor team',
  },
  {
    title: 'Academic board sync',
    time: 'Friday · 11:00 AM',
    owner: 'Dean’s office',
  },
]

const alerts = [
  {
    student: 'Maduka Shyamali',
    issue: 'Low attendance · 52%',
    status: 'Pending counsellor review',
    badge: 'badge-pending',
  },
  {
    student: 'Dulanga Perera',
    issue: 'Approved leave · 24 Oct – 27 Oct',
    status: 'Approved',
    badge: 'badge-approved',
  },
  {
    student: 'Kavindu Fernando',
    issue: 'Repeated absences · 3 modules',
    status: 'Escalated to admin',
    badge: 'badge-declined',
  },
]

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="container py-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-slate-500 uppercase tracking-[0.35em]">GrowED KDU</p>
            <h1 className="text-3xl font-semibold text-slate-900 mt-2">Admin dashboard</h1>
            <p className="text-slate-500">Monitor attendance, wellbeing alerts, and approvals from one screen.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="btn-secondary">Download report</button>
            <a href="/login" className="btn-kdu">Switch role</a>
          </div>
        </div>
      </header>

      <main className="container py-10 space-y-12">
        <section className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map(metric => (
            <div key={metric.label} className="card p-6 border border-slate-200/70">
              <p className="text-sm uppercase tracking-wide text-slate-500">{metric.label}</p>
              <div className="mt-4 flex items-end justify-between">
                <span className="text-3xl font-semibold text-slate-900">{metric.value}</span>
                <span className={`text-sm font-medium ${metric.changeTone}`}>{metric.change}</span>
              </div>
              <p className="text-xs text-slate-500 mt-2">{metric.subcopy}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.65fr_1fr]">
          <div className="card overflow-hidden border border-slate-200/70">
            <header className="flex flex-col gap-2 border-b border-slate-100 bg-slate-900/90 px-6 py-6 text-white md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Attendance overview</h2>
                <p className="text-slate-200 text-sm">Visualise monthly trends and quickly filter by intake.</p>
              </div>
              <button className="btn bg-white text-slate-900 hover:bg-slate-100">Select month</button>
            </header>
            <div className="relative bg-slate-900/80 px-6 pb-10 pt-8 text-white">
              <div className="absolute inset-0 bg-[url('/img/back2.jpg')] opacity-20" />
              <div className="relative grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="rounded-2xl bg-white/10 p-6 backdrop-blur-sm">
                    <p className="text-sm text-slate-200 uppercase tracking-wide">Highlight</p>
                    <h3 className="mt-2 text-2xl font-semibold">Intake 42 · 96% attendance</h3>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                      Highest engagement score this term. Keep momentum by nudging the two at-risk students identified below.
                    </p>
                  </div>
                  <div className="grid gap-4">
                    <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                      <span>At-risk students</span>
                      <span className="text-orange-300 font-semibold">6</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                      <span>Pending excuses</span>
                      <span className="text-slate-100 font-semibold">3</span>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl bg-white text-slate-900 p-6">
                  <img
                    src="/img/attendance.svg"
                    alt="Attendance chart"
                    className="mx-auto h-28 w-28 object-contain"
                  />
                  <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                    Replace this placeholder with a live chart component. Use stacked bars to show present, excused, and absent counts per week.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="card border border-slate-200/70 p-6">
              <h2 className="text-lg font-semibold text-slate-900">Quick actions</h2>
              <div className="mt-4 space-y-4">
                {quickActions.map(action => (
                  <a
                    key={action.title}
                    href={action.href}
                    className="block rounded-2xl bg-slate-50 px-4 py-3 hover:bg-slate-100 transition-colors"
                  >
                    <p className="font-medium text-slate-900">{action.title}</p>
                    <p className="text-sm text-slate-600">{action.description}</p>
                  </a>
                ))}
              </div>
            </div>

            <div className="card border border-slate-200/70 p-6">
              <h2 className="text-lg font-semibold text-slate-900">Upcoming sessions</h2>
              <ul className="mt-4 space-y-4">
                {upcoming.map(item => (
                  <li key={item.title} className="rounded-xl border border-slate-200/70 px-4 py-3">
                    <p className="font-medium text-slate-900">{item.title}</p>
                    <p className="text-sm text-indigo-600">{item.time}</p>
                    <p className="text-xs text-slate-500 mt-1">{item.owner}</p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </section>

        <Section
          className="bg-white border border-slate-200/70 rounded-3xl"
          title="Student status updates"
          subtitle="Mirror the approval cards from the Figma admin flow. Swap these placeholders with live data."
        >
          <div className="grid gap-6 lg:grid-cols-3">
            {alerts.map(alert => (
              <div key={alert.student} className="rounded-3xl border border-slate-200/80 bg-slate-50 p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-lg font-semibold text-slate-900">{alert.student}</p>
                  <span className={alert.badge}>{alert.status}</span>
                </div>
                <p className="text-sm text-slate-600">{alert.issue}</p>
                <button className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-500">
                  View timeline
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </Section>
      </main>
    </div>
  )
}