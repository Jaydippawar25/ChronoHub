import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function Register() {
  const { register } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '', requestedRole: 'customer' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await register({ ...form, requestedRole: 'customer' })
      navigate('/')
    } catch (err) {
      toast.error(err.message.replace('Firebase: ', ''))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-[#FAF8F5] dark:bg-charcoal-950 text-charcoal-900 dark:text-gold-50">
      <div className="w-full max-w-md space-y-8 rounded-3xl border border-charcoal-900/10 dark:border-gold-100/10 bg-white dark:bg-charcoal-900 p-8 shadow-2xl backdrop-blur-md">
        <h1 className="font-display text-3xl font-bold text-charcoal-900 dark:text-gold-50 text-center">Create Your Account</h1>
        <p className="mt-1 text-xs text-charcoal-600 dark:text-gold-100/60 text-center font-medium">
          Join ChronoHub to acquire and manage certified luxury timepieces.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-gold-600 dark:text-gold-400 mb-1 font-bold">Full Name</label>
            <input
              required
              placeholder="e.g. John Doe"
              className="input-field w-full"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-gold-600 dark:text-gold-400 mb-1 font-bold">Email Address</label>
            <input
              required
              type="email"
              placeholder="john@example.com"
              className="input-field w-full"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-gold-600 dark:text-gold-400 mb-1 font-bold">Password</label>
            <input
              required
              type="password"
              placeholder="Minimum 6 characters"
              minLength={6}
              className="input-field w-full"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <button disabled={loading} className="btn-primary w-full !bg-gold-500 !text-charcoal-950 hover:!bg-gold-400 font-bold mt-2 py-3 shadow-md">
            {loading ? 'Creating Account…' : 'Create Customer Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-charcoal-600 dark:text-gold-100/60 font-medium">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-gold-600 dark:text-gold-400 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
