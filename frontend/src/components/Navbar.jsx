import React, { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

const navLinks = [
  { path: '/admin/dashboard', label: 'Admin' },
  { path: '/counsellor/dashboard', label: 'Counsellor' },
  { path: '/lecturer/dashboard', label: 'Lecturer' },
  { path: '/counsellor/requests', label: 'Requests' },
  { path: '/chat', label: 'Chat' },
  { path: '/profile', label: 'Profile' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  const navLinkClass = ({ isActive }) => 
    `px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
      isActive 
        ? 'bg-indigo-600 text-white shadow-md' 
        : 'text-slate-700 hover:bg-slate-100'
    }`

  return (
    <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur-md shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
            <img src="/img/logo black.png" alt="GrowED KDU" className="h-8 w-auto transition-transform group-hover:scale-105" />
            <span className="hidden sm:inline text-lg font-bold text-indigo-600">GrowED KDU</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map(link => (
              <NavLink
                key={link.path}
                to={link.path}
                className={navLinkClass}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Auth Buttons & Mobile Menu Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex gap-2">
              <NavLink to="/login" className="px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors">
                Log in
              </NavLink>
              <NavLink to="/signup" className="px-4 py-2 rounded-md text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-md">
                Sign up
              </NavLink>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden inline-flex items-center justify-center p-2 rounded-md text-slate-700 hover:bg-slate-100 transition-colors"
              aria-expanded={mobileOpen}
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <nav className="lg:hidden border-t border-slate-200 py-4 px-2 space-y-2">
            {navLinks.map(link => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                {link.label}
              </NavLink>
            ))}
            <div className="flex flex-col gap-2 pt-2 border-t border-slate-200 mt-2">
              <NavLink to="/login" className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 text-center transition-colors">
                Log in
              </NavLink>
              <NavLink to="/signup" className="block px-3 py-2 rounded-md text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 text-center transition-colors shadow-md">
                Sign up
              </NavLink>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}