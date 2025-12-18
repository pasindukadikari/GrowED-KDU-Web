import React from 'react'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <img src="/img/logo black.png" alt="GrowED KDU" className="h-8 w-auto" />
              <span className="font-bold text-indigo-600">GrowED KDU</span>
            </div>
            <p className="text-sm text-slate-600">Empowering students and mentors for academic excellence.</p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-slate-900 mb-3 text-sm">Dashboards</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/admin/dashboard" className="text-slate-600 hover:text-indigo-600 transition-colors">Admin</a></li>
              <li><a href="/counsellor/dashboard" className="text-slate-600 hover:text-indigo-600 transition-colors">Counsellor</a></li>
              <li><a href="/lecturer/dashboard" className="text-slate-600 hover:text-indigo-600 transition-colors">Lecturer</a></li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-semibold text-slate-900 mb-3 text-sm">Features</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-slate-600 hover:text-indigo-600 transition-colors">Appointments</a></li>
              <li><a href="#" className="text-slate-600 hover:text-indigo-600 transition-colors">Attendance</a></li>
              <li><a href="#" className="text-slate-600 hover:text-indigo-600 transition-colors">Chat</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-slate-900 mb-3 text-sm">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-slate-600 hover:text-indigo-600 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-slate-600 hover:text-indigo-600 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="text-slate-600 hover:text-indigo-600 transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-slate-200 pt-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-slate-600">© {currentYear} Kotelawala Defence University. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="text-slate-600 hover:text-indigo-600 transition-colors text-sm">Privacy</a>
            <a href="#" className="text-slate-600 hover:text-indigo-600 transition-colors text-sm">Terms</a>
            <a href="#" className="text-slate-600 hover:text-indigo-600 transition-colors text-sm">Support</a>
          </div>
        </div>
      </div>
    </footer>
  )
}