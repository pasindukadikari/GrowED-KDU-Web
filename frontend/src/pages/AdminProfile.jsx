import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { logout, getUserInfo } from "../utils/auth.js";

export default function AdminProfile() {
  const navigate = useNavigate();
  const userInfo = getUserInfo();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    // Hide navbar and footer
    const navbar = document.querySelector("header");
    const footer = document.querySelector("footer");

    if (navbar) navbar.classList.add("hidden-navbar");
    if (footer) footer.classList.add("hidden-footer");

    return () => {
      if (navbar) navbar.classList.remove("hidden-navbar");
      if (footer) footer.classList.remove("hidden-footer");
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <img
        src="/img/back2.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-900/85 to-slate-950/95" />

      <header className="relative z-10 border-b border-white/10">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-6">
          <div className="flex items-center gap-3">
            <img
              src="/img/logo white.png"
              alt="GrowED KDU"
              className="h-10 w-auto drop-shadow-xl"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
                GrowED KDU
              </p>
              <h1 className="text-2xl font-semibold text-white">
                Admin profile
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center justify-center size-11 rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-white/20"
              title="Back to dashboard"
            >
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
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-rose-500/50 bg-rose-500/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.28em] text-rose-300 hover:bg-rose-500/20 transition-colors"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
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
            <h1 className="text-3xl font-semibold text-white">
              Administrator profile
            </h1>
            <p className="text-sm text-white/70">
              Manage system settings, permissions, and administrative
              configurations.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="rounded-full border border-white/10 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
              Admin
            </span>
          </div>
        </header>

        <section className="grid gap-6 rounded-[32px] border border-white/10 bg-white/10 p-8 backdrop-blur-xl">
          <article className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-black/30 p-6">
              <h2 className="text-lg font-semibold text-white">
                Profile details
              </h2>
              <dl className="mt-4 space-y-3 text-sm text-white/80">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <dt className="text-white/60">Name</dt>
                  <dd className="font-medium text-white">
                    {userInfo?.name || "Administrator"}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <dt className="text-white/60">Email</dt>
                  <dd className="font-medium text-white">
                    {userInfo?.email || "admin@kdu.ac.lk"}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <dt className="text-white/60">Role</dt>
                  <dd className="font-medium text-white">
                    System Administrator
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-white/60">Joined</dt>
                  <dd className="font-medium text-white">
                    {userInfo?.created_at ? new Date(userInfo.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'January 2024'}
                  </dd>
                </div>
              </dl>
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}
