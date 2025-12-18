import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"

const roleOptions = [
  { value: "ADMIN", label: "Administrator" },
  { value: "COUNSELLOR", label: "Counsellor" },
  { value: "LECTURER", label: "Lecturer" }
];

const Signup = () => {
  const nav = useNavigate()
  const [form, setForm] = useState({ 
    first_name: "", 
    last_name: "", 
    email: "", 
    password: "", 
    confirmPassword: "",
    role: ""
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [success, setSuccess] = useState(false)

  const isValidKduEmail = (email) => {
    const emailLower = email.toLowerCase().trim();
    
    // Must end with @kdu.ac.lk
    if (!emailLower.endsWith("@kdu.ac.lk")) {
      return false;
    }

    // Extract the name part before @kdu.ac.lk
    const namePart = emailLower.slice(0, -"@kdu.ac.lk".length);
    
    // Name part must be at least 2 characters
    if (namePart.length < 2) {
      return false;
    }
    
    // Name part must only contain letters and optionally one period (no hyphens, apostrophes, or numbers)
    const nameRegex = /^[a-zA-Z]+(\.[a-zA-Z]+)?$/;
    if (!nameRegex.test(namePart)) {
      return false;
    }
    
    // Name part should not start or end with period
    if (namePart.startsWith('.') || namePart.endsWith('.')) {
      return false;
    }
    
    // Name part should not have consecutive periods
    if (namePart.includes('..')) {
      return false;
    }

    return true;
  }

  const validateForm = () => {
    const newErrors = {}
    const nameRegex = /^[a-zA-Z\s'-]+$/ // Only letters, spaces, hyphens, and apostrophes
    
    if (!form.first_name.trim()) {
      newErrors.first_name = 'First name is required'
    } else if (form.first_name.trim().length < 2) {
      newErrors.first_name = 'First name must be at least 2 characters'
    } else if (form.first_name.trim().length > 50) {
      newErrors.first_name = 'First name must be less than 50 characters'
    } else if (!nameRegex.test(form.first_name.trim())) {
      newErrors.first_name = 'First name can only contain letters, spaces, hyphens, and apostrophes'
    }
    
    if (!form.last_name.trim()) {
      newErrors.last_name = 'Last name is required'
    } else if (form.last_name.trim().length < 2) {
      newErrors.last_name = 'Last name must be at least 2 characters'
    } else if (form.last_name.trim().length > 50) {
      newErrors.last_name = 'Last name must be less than 50 characters'
    } else if (!nameRegex.test(form.last_name.trim())) {
      newErrors.last_name = 'Last name can only contain letters, spaces, hyphens, and apostrophes'
    }
    
    if (!form.email) {
      newErrors.email = 'Email is required'
    } else if (!isValidKduEmail(form.email)) {
      newErrors.email = 'Please use a valid KDU email (name@kdu.ac.lk or name.lastname@kdu.ac.lk only)';
    }

    if (!form.password) {
      newErrors.password = 'Password is required'
    } else if (form.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long'
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password)) {
      newErrors.password = 'Password must contain uppercase, lowercase, and number'
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    if (!form.role) {
      newErrors.role = 'Please select a user type'
    }

    return newErrors
  }

  const capitalizeName = (value) => {
    return value.replace(/\b\w/g, char => char.toUpperCase())
  }

  const handleFirstNameChange = (e) => {
    const capitalized = capitalizeName(e.target.value)
    setForm({ ...form, first_name: capitalized })
    if (errors.first_name) {
      setErrors({ ...errors, first_name: '' })
    }
  }

  const handleLastNameChange = (e) => {
    const capitalized = capitalizeName(e.target.value)
    setForm({ ...form, last_name: capitalized })
    if (errors.last_name) {
      setErrors({ ...errors, last_name: '' })
    }
  }

  const handleEmailChange = (e) => {
    setForm({ ...form, email: e.target.value })
    if (errors.email) {
      setErrors({ ...errors, email: '' })
    }
  }

  const handlePasswordChange = (e) => {
    setForm({ ...form, password: e.target.value })
    if (errors.password) {
      setErrors({ ...errors, password: '' })
    }
  }

  const handleConfirmPasswordChange = (e) => {
    setForm({ ...form, confirmPassword: e.target.value })
    if (errors.confirmPassword) {
      setErrors({ ...errors, confirmPassword: '' })
    }
  }

  const handleRoleChange = (e) => {
    setForm({ ...form, role: e.target.value })
    if (errors.role) {
      setErrors({ ...errors, role: '' })
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (loading) return
    
    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      setErrors(errors)
      return
    }

    setError("")
    setSuccess(false)
    setLoading(true)
    console.clear()
    console.log('\n========== SIGNUP ATTEMPT START ==========')
    
    try {
      console.log('📝 Signup attempt for:', form.email.toLowerCase())
      
      const baseUrl = import.meta.env.VITE_API_BASE
      console.log('📡 Sending signup request to:', `${baseUrl}/api/auth/register`)
      
      const res = await fetch(`${baseUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          email: form.email.toLowerCase(),
          password: form.password,
          role: form.role
        }),
      })

      const data = await res.json().catch(() => ({}))
      
      console.log('📊 Response status:', res.status)
      console.log('📦 Response data:', JSON.stringify(data, null, 2))

      if (!res.ok) {
        console.log(' Signup failed:', data.message || data.error || "Registration failed")
        
        // Handle field-specific errors from server
        if (data.field) {
          setErrors({ [data.field]: data.message || data.error || "Validation failed" })
        } else if (data.errors && typeof data.errors === 'object') {
          setErrors(data.errors)
        } else if (data.details && data.details.includes('email is already registered')) {
          setErrors({ email: 'This email is already registered' })
        } else if (data.error && data.error.includes('already registered')) {
          setErrors({ email: data.error })
        } else {
          setError(data.message || data.error || "Registration failed")
        }
        
        throw new Error(data.message || data.error || "Registration failed")
      }
      
      console.log('Signup successful')
      setSuccess(true)
      setLoading(false)

      // Show success message and redirect to login
      setTimeout(() => {
        nav("/login", { 
          state: { 
            message: 'Registration successful! Please log in with your credentials.' 
          }
        })
      }, 2000)
      
    } catch (err) {
      console.error("❌ Signup error:", err.message)
      setError(err.message || "Registration failed")
      setSuccess(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-50">
      <img
        src="/img/back2.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-90"
      />
      <div className="absolute inset-0 bg-slate-950/10" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center px-6 pb-16 pt-28 lg:pt-16">
        <div className="mb-8 flex items-center justify-between text-xs uppercase tracking-[0.35em] text-white/80">
          <div className="flex items-center gap-3">
            <img src="/img/logo white.png" alt="GrowED KDU" className="h-10 w-auto drop-shadow-xl" />
            <span>GrowED KDU</span>
          </div>
          <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-[0.7rem]">
            <span className="size-2 rounded-full bg-green-400" />
            Create your account
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/10 p-10 backdrop-blur-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/8 via-transparent to-white/5" />
            <div className="absolute -left-20 -top-32 h-56 w-56 rounded-full bg-indigo-500/50 blur-3xl" />
            <div className="absolute -right-16 bottom-0 h-56 w-56 rounded-full bg-purple-500/40 blur-3xl" />

            <div className="relative z-10 space-y-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.4em] text-white/70">
                  Join GrowED KDU
                </p>
                <h1 className="mt-3 text-3xl font-semibold leading-tight text-white sm:text-4xl">
                  Your academic journey starts here
                </h1>
                <p className="mt-4 max-w-xl text-sm text-slate-200/90 sm:text-base">
                  Create your account to access the GrowED KDU platform. Choose your role to unlock 
                  specialized features for academic administration and student support.
                </p>
              </div>
            </div>
          </section>

          <section className="relative rounded-[28px] bg-white p-8 shadow-[0_30px_80px_rgba(15,23,42,0.45)] sm:p-10">
            <div className="absolute inset-x-0 top-0 h-1 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-orange-500" />
            <header className="mb-8 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-500">
                Create account
              </p>
              <h2 className="text-2xl font-semibold text-slate-900">Join GrowED KDU</h2>
              <p className="text-sm text-slate-500">
                Fill in your details to create your account and start your academic journey.
              </p>
            </header>

            <form className="space-y-6" onSubmit={submit}>
              {success && (
                <div className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-600">
                   Registration successful! Redirecting to login...
                </div>
              )}
              
              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="first_name" className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                    First name
                  </label>
                  <input
                    id="first_name"
                    type="text"
                    className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                      errors.first_name 
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/30' 
                        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/30'
                    }`}
                    placeholder="John"
                    value={form.first_name}
                    onChange={handleFirstNameChange}
                    required
                  />
                  {errors.first_name && (
                    <p className="text-xs text-rose-500 mt-1">{errors.first_name}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="last_name" className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                    Last name
                  </label>
                  <input
                    id="last_name"
                    type="text"
                    className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                      errors.last_name 
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/30' 
                        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/30'
                    }`}
                    placeholder="Doe"
                    value={form.last_name}
                    onChange={handleLastNameChange}
                    required
                  />
                  {errors.last_name && (
                    <p className="text-xs text-rose-500 mt-1">{errors.last_name}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                  University email
                </label>
                <input
                  id="email"
                  type="email"
                  className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                    errors.email 
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/30' 
                      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/30'
                  }`}
                  placeholder="name@kdu.ac.lk"
                  value={form.email}
                  onChange={handleEmailChange}
                  autoComplete="email"
                  required
                />
                {errors.email && (
                  <p className="text-xs text-rose-500 mt-1">{errors.email}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="role" className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                  User Type
                </label>
                <select
                  id="role"
                  className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                    errors.role 
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/30' 
                      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/30'
                  }`}
                  value={form.role}
                  onChange={handleRoleChange}
                  required
                >
                  <option value="">Select user type</option>
                  {roleOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.role && (
                  <p className="text-xs text-rose-500 mt-1">{errors.role}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="password" className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 pr-12 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                        errors.password 
                          ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/30' 
                          : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/30'
                      }`}
                      placeholder="••••••••"
                      value={form.password}
                      onChange={handlePasswordChange}
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs text-rose-500 mt-1">{errors.password}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="mb-1 mt-1 text-xs font-semibold uppercase tracking-[0.28em] text-slate-500 flex items-center">
                    <span className="mr-1">Confirm</span>
                    password
                  </label>
                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 pr-12 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                        errors.confirmPassword 
                          ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/30' 
                          : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/30'
                      }`}
                      placeholder="••••••••"
                      value={form.confirmPassword}
                      onChange={handleConfirmPasswordChange}
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-xs text-rose-500 mt-1">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-900/40 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? "Creating account…" : "Create account"}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
                Sign in
              </Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}

export default Signup
