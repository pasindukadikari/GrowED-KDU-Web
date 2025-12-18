import React from 'react'
import { useNavigate } from 'react-router-dom'

const welcomeHighlights = [
  {
    title: 'Role-based sign in',
    copy: 'Pick counsellor, lecturer, or administrator and land on a tailored workspace instantly.',
  },
  {
    title: 'Live attendance tools',
    copy: 'Import sheets, visualise intakes, and surface students who need support in seconds.',
  },
  {
    title: 'Unified conversations',
    copy: 'Jump into the GrowED chat hub to resolve student requests without leaving the dashboard.',
  },
]

export default function Welcome() {
  const nav = useNavigate()

  React.useEffect(() => {
    const userRole = localStorage.getItem('userRole')
    if (userRole === 'STUDENT') {
      localStorage.clear()
    }
  }, [])

  return (
    <section className="welcome-hero">
      <div className="welcome-hero__background" aria-hidden="true">
        <img src="/img/login-bg.jpg" alt="" className="welcome-hero__image" />
        <div className="welcome-hero__scrim" />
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
          Together we learn,
          <br />
          together we achieve,
          <br />
          together we grow stronger.
        </h1>

        <p className="welcome-hero__subcopy">
          Empowering KDU students and mentors with the same flows you mapped in Figma—now translated into an interactive web app.
        </p>

        <div className="welcome-hero__cta-row">
          <button
            type="button"
            className="welcome-hero__cta"
            onClick={() => nav('/login')}
          >
            Let’s Start
            <span className="welcome-hero__cta-icon" aria-hidden="true">&rarr;</span>
          </button>
          <button
            type="button"
            className="welcome-hero__link"
            onClick={() => nav('/signup')}
          >
            create your account
          </button>
        </div>

        <div className="mt-10 grid gap-4 w-full sm:grid-cols-3">
          {welcomeHighlights.map(item => (
            <div
              key={item.title}
              className="rounded-3xl bg-white/8 p-5 text-left backdrop-blur-md glass-border"
            >
              <p className="text-sm font-semibold tracking-[0.16em] uppercase text-orange-200/90">
                {item.title}
              </p>
              <p className="mt-3 text-sm text-slate-200 leading-relaxed">
                {item.copy}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
