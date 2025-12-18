import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const roleTiles = [
  {
    id: "ADMIN",
    title: "Administrator",
    description:
      "Manage campus operations, oversee all user roles, and maintain system administration.",
    accent: "from-indigo-600/80 via-purple-600/70 to-slate-900/70",
    fallback: { email: "admin@kdu.ac.lk", password: "password" },
  },
  {
    id: "COUNSELLOR",
    title: "Counsellor",
    description:
      "Provide student guidance, manage appointments, and support mental wellbeing initiatives.",
    accent: "from-purple-600/80 via-indigo-500/70 to-sky-500/60",
    fallback: { email: "counsellor@kdu.ac.lk", password: "password" },
  },
  {
    id: "LECTURER",
    title: "Lecturer",
    description:
      "Deliver academic instruction, manage class schedules, and track student performance.",
    accent: "from-sky-500/80 via-indigo-500/70 to-purple-500/60",
    fallback: { email: "lecturer@kdu.ac.lk", password: "password" },
  },
];

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeRole, setActiveRole] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const isValidKduEmail = (emailInput) => {
    const email = emailInput.toLowerCase().trim();

    // Must end with @kdu.ac.lk
    if (!email.endsWith("@kdu.ac.lk")) {
      return false;
    }

    // Extract the name part before @kdu.ac.lk
    const namePart = email.slice(0, -"@kdu.ac.lk".length);
    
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
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!isValidKduEmail(form.email)) {
      newErrors.email = 'Please use a valid KDU email (name@kdu.ac.lk or name.lastname@kdu.ac.lk only)';
    }
    
    if (!form.password.trim()) {
      newErrors.password = 'Password is required';
    }
    
    return newErrors;
  };

  const roleHint = useMemo(() => {
    if (!activeRole) return "";
    const { email, password } = activeRole.fallback;
    return `${email} · ${password}`;
  }, [activeRole]);

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;
    
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setErrors({});
    setError("");
    setLoading(true);
    console.clear();
    console.log("\n========== LOGIN ATTEMPT START ==========");
    try {
      console.log("🔐 Login attempt for:", form.email.toLowerCase());

      if (!isValidKduEmail(form.email)) {
        setErrors({ email: "Please use a valid KDU email (name@kdu.ac.lk or name.lastname@kdu.ac.lk only)" });
        throw new Error("Please use a valid KDU email (name@kdu.ac.lk or name.lastname@kdu.ac.lk only)");
      }

      const baseUrl = import.meta.env.VITE_API_BASE;
      console.log("📡 Sending login request to:", `${baseUrl}/api/auth/login`);

      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.toLowerCase(),
          password: form.password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      console.log("📊 Response status:", res.status);
      console.log("📦 Response data:", JSON.stringify(data, null, 2));
      console.log("📦 Response data.user:", data.user);
      console.log("📦 Response data.role:", data.role);

      if (!res.ok) {
        console.log(
          "❌ Login failed:",
          data.message || data.error || "Invalid credentials"
        );
        throw new Error(data.message || data.error || "Invalid credentials");
      }

      console.log("✅ Login successful");

      if (data.accessToken)
        localStorage.setItem("accessToken", data.accessToken);
      if (data.refreshToken)
        localStorage.setItem("refreshToken", data.refreshToken);

      localStorage.setItem("userEmail", form.email.toLowerCase());

      const role = data.user?.role || data.role || "STUDENT";
      console.log("👤 User role detected:", role);
      console.log("👤 Checking role type:", typeof role, "Value:", role);
      localStorage.setItem("userRole", role);

      if (data.user) {
        localStorage.setItem(
          "savedUserData",
          JSON.stringify({
            id: data.user.id,
            email: form.email.toLowerCase(),
            role,
            name:
              data.user.name ||
              `${data.user.first_name} ${data.user.last_name}`,
            created_at: data.user.created_at
          })
        );
      }

      switch (role) {
        case "ADMIN":
          console.log("🎯 Redirecting to Admin Dashboard");
          console.log("🎯 Role matched ADMIN, navigating now");
          console.log("========== LOGIN SUCCESS - REDIRECTING ==========\n");
          setTimeout(() => nav("/admin/dashboard"), 800);
          break;
        case "COUNSELLOR":
          console.log("🎯 Redirecting to Counsellor Dashboard");
          console.log("🎯 Role matched COUNSELLOR, navigating now");
          console.log("========== LOGIN SUCCESS - REDIRECTING ==========\n");
          setTimeout(() => nav("/counsellor/dashboard"), 800);
          break;
        case "LECTURER":
          console.log("🎯 Redirecting to Lecturer Dashboard");
          console.log("🎯 Role matched LECTURER, navigating now");
          console.log("========== LOGIN SUCCESS - REDIRECTING ==========\n");
          setTimeout(() => nav("/lecturer/dashboard"), 800);
          break;
        default:
          console.log("🎯 Redirecting to Admin Dashboard (default)");
          console.log("🎯 No role match, defaulting to Admin. Role was:", role);
          console.log("========== LOGIN SUCCESS - REDIRECTING ==========\n");
          setTimeout(() => nav("/admin/dashboard"), 800);
          break;
      }
    } catch (err) {
      console.error("❌ Login error:", err.message);
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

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
            <img
              src="/img/logo white.png"
              alt="GrowED KDU"
              className="h-10 w-auto drop-shadow-xl"
            />
            <span>GrowED KDU</span>
          </div>
          <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 text-[0.7rem]">
            <span className="size-2 rounded-full bg-orange-400" />
            Secure campus portal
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
                  Welcome to GrowED KDU
                </p>
                <h1 className="mt-3 text-3xl font-semibold leading-tight text-white sm:text-4xl">
                  Your academic journey starts here
                </h1>
                <p className="mt-4 max-w-xl text-sm text-slate-200/90 sm:text-base">
                  Connect with your KDU community through our unified platform.
                  Whether you're managing student welfare, leading lectures, or
                  providing guidance - your workspace awaits.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-center mt-6">
              <img src="/img/logo white.png" alt="GrowED KDU" className="w-64 h-64 drop-shadow-xl" />
            </div>
          </section>

          <section className="relative rounded-[28px] bg-white p-8 shadow-[0_30px_80px_rgba(15,23,42,0.45)] sm:p-10">
            <div className="absolute inset-x-0 top-0 h-1 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-orange-500" />
            <header className="mb-8 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-500">
                Sign in
              </p>
              <h2 className="text-2xl font-semibold text-slate-900">
                Welcome to GrowED KDU
              </h2>
              <p className="text-sm text-slate-500">
                Sign in with your university email to continue. Your session
                routing respects the Figma flows for each role.
              </p>
            </header>

            <form className="space-y-6" onSubmit={submit}>
              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label
                  htmlFor="login-email"
                  className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500"
                >
                  University email
                </label>
                <input
                  id="login-email"
                  type="email"
                  className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                    errors.email 
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/30' 
                      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/30'
                  }`}
                  placeholder="name@kdu.ac.lk"
                  value={form.email}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value });
                    if (errors.email) {
                      setErrors({ ...errors, email: '' });
                    }
                  }}
                  autoComplete="email"
                  required
                />
                {errors.email && (
                  <p className="text-xs text-rose-500 mt-1">{errors.email}</p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="login-password"
                  className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 pr-12 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 ${
                      errors.password 
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/30' 
                        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/30'
                    }`}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={(e) => {
                      setForm({ ...form, password: e.target.value });
                      if (errors.password) {
                        setErrors({ ...errors, password: '' });
                      }
                    }}
                    autoComplete="current-password"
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

              <button
                type="submit"
                disabled={loading}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-900/40 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? "Signing in…" : "Sign in"}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 12h14M12 5l7 7-7 7"
                  />
                </svg>
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Don’t have an account?{" "}
              <Link
                to="/signup"
                className="font-semibold text-indigo-600 hover:text-indigo-500"
              >
                Create one
              </Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
