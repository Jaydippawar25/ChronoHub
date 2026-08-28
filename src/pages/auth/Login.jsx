import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function Login() {
  const { login, loginWithGoogle } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const u = await login(form.email, form.password)
      const isTargetAdmin = form.email.toLowerCase() === 'ram12@gmail.com' || form.email.includes('admin') || u?.email?.toLowerCase() === 'ram12@gmail.com' || u?.email?.includes('admin')
      if (isTargetAdmin) {
        toast.success('Welcome Admin — Redirecting to Control Panel')
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (err) {
      toast.error(err.message?.replace('Firebase: ', '') || 'Sign in failed')
    } finally {
      setLoading(false)
    }
  }

  async function handleDemoLogin(email, password) {
    setLoading(true)
    try {
      const u = await login(email, password)
      const isTargetAdmin = email.toLowerCase() === 'ram12@gmail.com' || email.includes('admin') || u?.email?.toLowerCase() === 'ram12@gmail.com' || u?.email?.includes('admin')
      if (isTargetAdmin) {
        toast.success('Welcome Admin — Redirecting to Control Panel')
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (err) {
      toast.error('Demo sign in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-[#FAF8F5] dark:bg-charcoal-950 text-charcoal-900 dark:text-gold-50">
      <div className="w-full max-w-md space-y-8 rounded-3xl border border-charcoal-900/10 dark:border-gold-100/10 bg-white dark:bg-charcoal-900 p-8 shadow-2xl backdrop-blur-md">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1 text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400 font-bold">
            <span>✦</span> Verified Access
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal-900 dark:text-gold-50">Welcome to ChronoHub</h1>
          <p className="text-xs text-charcoal-600 dark:text-gold-100/60 font-medium">
            Sign in to access your luxury watch wishlist, cart, and orders
          </p>
        </div>

        {/* Email / Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gold-600 dark:text-gold-400 mb-1.5">
              Email Address
            </label>
            <input
              required
              type="email"
              placeholder="name@example.com"
              className="input-field w-full"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-gold-600 dark:text-gold-400">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="text-[11px] text-charcoal-600 dark:text-gold-100/60 hover:text-gold-500 font-medium"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              required
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              className="input-field w-full"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full !bg-gold-500 !text-charcoal-950 hover:!bg-gold-400 font-bold shadow-md py-3 text-sm"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Accounts */}
        <div className="space-y-3 pt-2 border-t border-charcoal-900/10 dark:border-gold-100/10">
          <p className="text-center text-[11px] font-bold uppercase tracking-widest text-gold-600 dark:text-gold-400">
            Instant Admin & Demo Sign-In
          </p>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <button
              type="button"
              onClick={() => handleDemoLogin('ram12@gmail.com', 'password123')}
              className="col-span-2 rounded-xl border border-gold-400/60 bg-gold-400/30 py-3 text-center font-bold text-gold-800 dark:text-gold-200 hover:bg-gold-400/40 transition-colors shadow-md flex items-center justify-center gap-2"
            >
              <span>⚡</span> Sign In as Ram (Admin)
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('customer@chronohub.com', 'password123')}
              className="rounded-xl border border-charcoal-900/10 dark:border-gold-100/10 bg-[#F2ECE1] dark:bg-charcoal-850 py-2.5 text-center font-bold text-charcoal-900 dark:text-gold-100 hover:border-gold-500 transition-colors shadow-sm"
            >
              👤 Customer Demo
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('admin@chronohub.com', 'password123')}
              className="rounded-xl border border-gold-400/40 bg-gold-400/20 py-2.5 text-center font-bold text-gold-700 dark:text-gold-300 hover:bg-gold-400/30 transition-colors shadow-sm"
            >
              👑 Main Admin
            </button>
          </div>
        </div>

        {/* Google OAuth Button */}
        <div>
          <button
            type="button"
            onClick={() => loginWithGoogle().then(() => navigate('/'))}
            className="btn-outline w-full !border-charcoal-900/20 dark:!border-gold-100/15 text-xs py-2.5 font-bold flex items-center justify-center gap-2"
          >
            <span>🌐</span> Continue with Google
          </button>
        </div>

        {/* Sign up redirect */}
        <p className="text-center text-xs text-charcoal-600 dark:text-gold-100/60 font-medium">
          New to ChronoHub?{' '}
          <Link to="/register" className="font-bold text-gold-600 dark:text-gold-400 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
