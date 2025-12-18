import React from 'react';

const achievements = [
  { label: 'Courses taught', value: '12' },
  { label: 'Average rating', value: '4.7' },
  { label: 'Sessions completed', value: '320' },
];

const quickLinks = [
  { title: 'Edit profile details', description: 'Update your name, faculty, and contact info' },
  { title: 'Notification preferences', description: 'Choose email and in-app alerts' },
  { title: 'Security', description: 'Change password or enable MFA' },
];

export default function Profile() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <img
        src="/img/login-bg.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-30"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/92 via-slate-900/90 to-slate-950/96" />

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-12">
        <header className="flex flex-col items-center gap-6 rounded-[32px] border border-white/10 bg-white/10 p-10 text-center backdrop-blur-xl">
          <img
            src="/img/logo white.png"
            alt="GrowED KDU"
            className="h-16 w-auto drop-shadow-[0_25px_50px_rgba(15,23,42,0.45)]"
          />
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
              GrowED KDU
            </p>
            <h1 className="text-3xl font-semibold text-white">Your profile</h1>
            <p className="text-sm text-white/70">
              Mirror of the Figma profile frame—gradient glow, stats, and quick actions to keep your details
              current.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="rounded-full border border-white/10 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
              Lecturer
            </span>
            <span className="rounded-full border border-white/10 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
              Faculty of Computing
            </span>
          </div>
        </header>

        <section className="grid gap-6 rounded-[32px] border border-white/10 bg-white/10 p-8 backdrop-blur-xl lg:grid-cols-[1.2fr_1fr]">
          <article className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-black/30 p-6">
              <h2 className="text-lg font-semibold text-white">Profile details</h2>
              <dl className="mt-4 space-y-3 text-sm text-white/80">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <dt className="text-white/60">Name</dt>
                  <dd className="font-medium text-white">Dr. Kokila Dissanayake</dd>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <dt className="text-white/60">Email</dt>
                  <dd className="font-medium text-white">kokila.dissanayake@kdu.ac.lk</dd>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <dt className="text-white/60">Department</dt>
                  <dd className="font-medium text-white">Information Technology</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-white/60">Joined</dt>
                  <dd className="font-medium text-white">January 2021</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-3xl border border-white/10 bg-black/30 p-6">
              <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">
                Achievements
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {achievements.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-5 text-center">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/60">{item.label}</p>
                    <p className="mt-2 text-2xl font-semibold text-white">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <aside className="space-y-4 rounded-3xl border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">
              Quick links
            </h3>
            <div className="space-y-3">
              {quickLinks.map((link) => (
                <button
                  key={link.title}
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-4 text-left transition hover:border-white/20 hover:bg-white/10"
                >
                  <p className="text-sm font-semibold text-white">{link.title}</p>
                  <p className="text-xs text-white/60">{link.description}</p>
                </button>
              ))}
            </div>
            <button className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white hover:bg-white/20">
              Edit profile
            </button>
          </aside>
        </section>
      </main>
    </div>
  );
}
