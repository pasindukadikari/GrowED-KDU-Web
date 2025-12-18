import React from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import AppRoutes from './AppRoutes.jsx'

export default function App() {
  const location = useLocation()
  const hideShellPaths = ['/', '/figma', '/welcome', '/login', '/signup']
  const showShell = !hideShellPaths.includes(location.pathname)
  
  return (
    <div className="min-h-screen flex flex-col">
      {showShell && <Navbar />}
      <main className="flex-1">
        <AppRoutes />
      </main>
      {showShell && <Footer />}
    </div>
  )
}
