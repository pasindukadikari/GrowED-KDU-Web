import React from 'react'
import Section from '../components/Section.jsx'

const roles = [
  {
    title: 'Counsellor',
    description: 'Track student wellbeing, manage referrals, and tailor interventions with quick insights.',
    accent: 'from-indigo-500/20 via-purple-500/20 to-sky-500/20',
    border: 'border-indigo-500/40',
  },
  {
    title: 'Lecturer',
    description: 'Monitor attendance trends, view module performance, and send nudges in one workspace.',
    accent: 'from-purple-500/20 via-blue-500/20 to-indigo-500/20',
    border: 'border-purple-500/40',
  },
  {
    title: 'Administrator',
    description: 'Oversee cohorts, approvals, and cross-campus communications with automated workflows.',
    accent: 'from-sky-500/20 via-indigo-500/20 to-purple-500/20',
    border: 'border-sky-500/40',
  },
]

const modules = [
  {
    title: 'Attendance Intelligence',
    copy: 'Visualise cohorts by risk level, filter by intake, and export in seconds.',
    media: '/img/attendance.svg',
  },
  {
    title: 'Counsellor Engagement',
    copy: 'Log sessions, follow up on notes, and spot students who need extra support.',
    media: '/img/admin-chat.svg',
  },
  {
    title: 'Administrative Control',
    copy: 'Approve requests, configure academic calendars, and manage access centrally.',
    media: '/img/logo plain.png',
  },
]

const journey = [
  {
    label: '1. Welcome & Sign in',
    detail: 'University email SSO keeps access secure while greeting users with the GrowED brand story.',
  },
  {
    label: '2. Personalised dashboards',
    detail: 'Role-based layouts highlight the tools and alerts your team needs first.',
  },
  {
    label: '3. Guided workflows',
    detail: 'Every action flows from the same hub—no switching systems or chasing spreadsheets.',
  },
]

export default function Home() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <header className="kdu-header">
        <div className="kdu-container py-6 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <img
              src="/img/logo white.png"
              alt="GrowED KDU"
              className="h-10 w-auto drop-shadow-lg"
            />
            <div className="font-semibold tracking-[0.3em] uppercase text-xs">GrowED KDU</div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <a href="#roles" className="hover:text-orange-300 transition-colors">Who we support</a>
            <a href="#modules" className="hover:text-orange-300 transition-colors">Key modules</a>
            <a href="#journey" className="hover:text-orange-300 transition-colors">How it works</a>
          </nav>
          <div className="flex items-center gap-3">
            <a href="/login" className="btn-ghost text-white/80 hover:text-white hover:bg-white/10">
              Sign in
            </a>
            <a href="/dashboard" className="btn-primary btn-large hidden sm:inline-flex">
              Preview dashboard
            </a>
          </div>
        </div>
      </header>

      {/* Welcome hero */}
      <section className="welcome-hero">
        <div className="welcome-hero__background">
          <img
            src="/img/login-bg.jpg"
            alt="Students collaborating"
            className="welcome-hero__image"
          />
          <span className="welcome-hero__scrim" />
        </div>
        <div className="welcome-hero__accent">
          <span className="welcome-hero__accent-line welcome-hero__accent-line--primary" />
          <span className="welcome-hero__accent-line welcome-hero__accent-line--accent" />
        </div>

        <div className="welcome-hero__content">
          <div className="welcome-hero__brand">
            <img src="/img/logo white.png" alt="GrowED KDU" className="welcome-hero__brand-mark" />
            <span className="welcome-hero__brand-name">GrowED KDU</span>
          </div>
          <h1 className="welcome-hero__headline">
            Together we learn, together we achieve, together we grow stronger.
          </h1>
          <p className="welcome-hero__subcopy">
            A unified digital campus where counsellors, lecturers, and administrators collaborate
            on every student journey—with real-time attendance, wellbeing, and communication tools.
          </p>
          <div className="welcome-hero__cta-row">
            <a href="/login" className="welcome-hero__cta">
              Let’s Start
              <svg
                className="welcome-hero__cta-icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="M12 5l7 7-7 7" />
              </svg>
            </a>
            <a href="/dashboard" className="welcome-hero__link">
              preview the admin workspace
            </a>
          </div>
        </div>
      </section>

      {/* Role selector */}
      <Section
        id="roles"
        title="Built around each GrowED role"
        subtitle="A guided entry experience mirrors your Figma flows for counsellors, lecturers, and administrators."
      >
        <div className="grid gap-6 md:grid-cols-3">
          {roles.map(role => (
            <article
              key={role.title}
              className={`relative overflow-hidden rounded-3xl border bg-white p-8 backdrop-blur ${role.border}`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${role.accent}`} />
              <div className="relative z-10 space-y-3">
                <h3 className="text-xl font-semibold text-slate-900">{role.title}</h3>
                <p className="text-slate-600 leading-relaxed">{role.description}</p>
                <a href="/login" className="inline-flex items-center gap-2 font-medium text-indigo-600 hover:text-indigo-500">
                  Enter as {role.title.toLowerCase()}
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5l7 7-7 7" />
                  </svg>
                </a>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {/* Core modules */}
      <Section
        id="modules"
        title="Core web app modules"
        subtitle="Translate the visual blocks from Figma into live cards, tables, and guided workflows."
      >
        <div className="grid gap-6 lg:grid-cols-3">
          {modules.map(module => (
            <div key={module.title} className="card h-full overflow-hidden border border-slate-200/70">
              <div className="relative h-40 bg-slate-900/90 flex items-center justify-center">
                <img
                  src={module.media}
                  alt={module.title}
                  className="h-24 w-24 object-contain"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-purple-500/10" />
              </div>
              <div className="p-6 space-y-3">
                <h3 className="text-lg font-semibold text-slate-900">{module.title}</h3>
                <p className="text-slate-600 leading-relaxed">{module.copy}</p>
                <div className="flex items-center gap-2 text-sm font-medium text-indigo-600">
                  View screen in dashboard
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
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Journey */}
      <Section
        id="journey"
        className="bg-slate-900 text-slate-100"
        title="From welcome to daily operations"
        subtitle="Recreate the end-to-end experience from your Figma file with progressive content blocks."
      >
        <div className="grid gap-6 lg:grid-cols-3">
          {journey.map(step => (
            <div key={step.label} className="bg-white/5 glass-border rounded-3xl p-6 space-y-3">
              <h3 className="text-lg font-semibold text-white">{step.label}</h3>
              <p className="text-slate-200 text-sm leading-relaxed">{step.detail}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* CTA */}
      <Section className="bg-white">
        <div className="card relative overflow-hidden bg-slate-900 text-white p-10 md:p-12">
          <div className="absolute -left-24 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full bg-purple-500/30 blur-3xl" />
          <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <h3 className="text-3xl font-semibold">Bring your GrowED KDU flows to life</h3>
              <p className="text-slate-200">
                Map every frame from the Figma project into production-ready pages—faster, cleaner, and perfectly on-brand.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href="/dashboard" className="btn-kdu">Open the live dashboard</a>
              <a href="/login" className="btn-secondary">Sign in to start</a>
            </div>
          </div>
        </div>
      </Section>
    </div>
  )
}