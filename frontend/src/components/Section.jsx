import React from 'react'
export default function Section({ title, subtitle, children, className="" }) {
  return (
    <section className={`py-12 md:py-16 ${className}`}>
      <div className="container">
        {(title || subtitle) && (
          <header className="mb-8">
            {title && <h2 className="text-2xl md:text-3xl font-semibold">{title}</h2>}
            {subtitle && <p className="text-gray-600 mt-2">{subtitle}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  )
}