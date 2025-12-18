import React, { useMemo, useState } from 'react';

const demoRequests = [
  {
    id: 1,
    firstName: 'Melani',
    lastName: 'Sadiyan',
    email: 'A-13765657@kdu.ac.lk',
    status: 'Pending',
    date: '20 May 2025 · 10:00 AM',
    reason: 'Academic guidance for final year project selection.',
  },
  {
    id: 2,
    firstName: 'Pasindu',
    lastName: 'Adikari',
    email: 'pasindu@kdu.ac.lk',
    status: 'Pending',
    date: '20 May 2025 · 11:00 AM',
    reason: 'Career guidance discussion needed.',
  },
  {
    id: 3,
    firstName: 'Yuvini',
    lastName: 'Wickramarathne',
    email: 'yuvini@kdu.ac.lk',
    status: 'Approved',
    date: '20 May 2025 · 2:00 PM',
    reason: 'Personal counselling for stress management.',
  },
  {
    id: 4,
    firstName: 'Sanuji',
    lastName: 'Wickramathunga',
    email: 'sanuji@kdu.ac.lk',
    status: 'Pending',
    date: '20 May 2025 · 3:30 PM',
    reason: 'Academic support for course selection.',
  },
];

const tabs = ['Pending', 'Approved', 'All'];

export default function CounsellorRequests() {
  const [activeTab, setActiveTab] = useState('Pending');
  const [requests, setRequests] = useState(demoRequests);
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    if (activeTab === 'Pending') return requests.filter((r) => r.status === 'Pending');
    if (activeTab === 'Approved') return requests.filter((r) => r.status === 'Approved');
    return requests;
  }, [requests, activeTab]);

  const updateStatus = (status) => {
    if (!selected) return;
    setRequests((prev) =>
      prev.map((req) => (req.id === selected.id ? { ...req, status } : req)),
    );
    setSelected(null);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <img
        src="/img/back2.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-30"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/92 via-slate-900/90 to-slate-950/96" />

      <header className="relative z-10 border-b border-white/10">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-6 px-6 py-6">
          <div className="flex items-center gap-3">
            <img src="/img/logo white.png" alt="GrowED KDU" className="h-9 w-auto drop-shadow-xl" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
                GrowED KDU
              </p>
              <h1 className="text-xl font-semibold text-white">Student requests</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="inline-flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white hover:bg-white/20">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.6}
                  d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4a1.5 1.5 0 00-3 0v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"
                />
              </svg>
            </button>
            <button className="inline-flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white hover:bg-white/20">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.6}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-5xl px-6 py-12">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-semibold text-white">
            GrowED KDU · Student counselling services
          </h2>
          <p className="mt-2 text-sm text-white/70">
            This screen mirrors the counsellor “Requests” frame—moonlit gradients, rounded cards, and quick
            action badges.
          </p>
        </div>

        <div className="rounded-[32px] border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
          <div className="relative mb-6 flex flex-wrap justify-center gap-2 border-b border-white/10 pb-4">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-6 py-2 text-sm font-semibold transition ${
                  activeTab === tab
                    ? 'bg-white text-slate-900 shadow-[0_12px_40px_rgba(15,23,42,0.25)]'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center gap-4 px-4 py-16 text-sm text-white/70">
                <img src="/img/logo plain.png" alt="" className="h-14 w-14 opacity-80" />
                <p>No {activeTab.toLowerCase()} requests at the moment.</p>
              </div>
            ) : (
              filtered.map((req) => (
                <button
                  key={req.id}
                  onClick={() => setSelected(req)}
                  className="group flex w-full items-center justify-between rounded-3xl border border-white/10 bg-black/30 px-5 py-4 text-left transition hover:border-white/20 hover:bg-white/10"
                >
                  <div className="flex items-center gap-4">
                    <div className="inline-flex size-12 items-center justify-center rounded-full bg-indigo-500/30 text-base font-semibold text-white">
                      {req.firstName.slice(0, 1)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {req.firstName} {req.lastName}
                      </p>
                      <p className="text-xs text-white/60">{req.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-white/60">{req.date}</span>
                    <span
                      className={`rounded-full px-4 py-1 text-xs font-semibold ${
                        req.status === 'Pending'
                          ? 'badge-pending'
                          : req.status === 'Approved'
                            ? 'badge-approved'
                            : 'badge-declined'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </main>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-10">
          <div className="relative w-full max-w-md overflow-hidden rounded-[32px] border border-white/15 bg-white/10 p-8 backdrop-blur-xl">
            <button
              className="absolute right-6 top-6 text-white/70 hover:text-white"
              onClick={() => setSelected(null)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.6}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <header className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex size-12 items-center justify-center rounded-full bg-indigo-500/30 text-base font-semibold text-white">
                  {selected.firstName.slice(0, 1)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {selected.firstName} {selected.lastName}
                  </p>
                  <p className="text-xs text-white/60">{selected.email}</p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs font-semibold ${
                  selected.status === 'Pending'
                    ? 'badge-pending'
                    : selected.status === 'Approved'
                      ? 'badge-approved'
                      : 'badge-declined'
                }`}
              >
                {selected.status}
              </span>
            </header>

            <div className="mt-6 space-y-4 text-sm text-white/80">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-white/60">Requested slot</p>
                <p className="mt-1">{selected.date}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-white/60">Reason</p>
                <p className="mt-2 leading-relaxed text-white/90">{selected.reason}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => updateStatus('Approved')}
                className="flex-1 rounded-full border border-emerald-400/40 bg-emerald-400/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-200 hover:bg-emerald-400/30"
              >
                Approve
              </button>
              <button
                onClick={() => updateStatus('Declined')}
                className="flex-1 rounded-full border border-rose-400/40 bg-rose-400/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-rose-200 hover:bg-rose-400/30"
              >
                Decline
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}