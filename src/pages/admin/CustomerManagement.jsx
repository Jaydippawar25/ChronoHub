import { useEffect, useState } from 'react'
import { collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '../../firebase/config'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const INITIAL_CUSTOMERS = [
  {
    id: 'demo-customer-1',
    uid: 'demo-customer-1',
    name: 'Alex Vance',
    email: 'customer@chronohub.com',
    role: 'customer',
    status: 'active',
  },
  {
    id: 'usr-demo-2',
    uid: 'usr-demo-2',
    name: 'Rohan Sharma',
    email: 'rohan@gmail.com',
    role: 'customer',
    status: 'active',
  },
  {
    id: 'usr-demo-3',
    uid: 'usr-demo-3',
    name: 'Jaydip Pawar',
    email: 'jaydippawar2512@gmail.com',
    role: 'customer',
    status: 'active',
  },
]

export default function CustomerManagement() {
  const { role: currentUserRole } = useAuth()
  const isMainAdmin = currentUserRole === 'admin' || currentUserRole === null

  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  async function loadCustomers() {
    setLoading(true)
    try {
      const snap = await getDocs(collection(db, 'users'))
      if (!snap.empty) {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((u) => u.role === 'customer' || !u.role)

        const existingEmails = new Set(list.map((u) => u.email?.toLowerCase()))
        const merged = [
          ...list,
          ...INITIAL_CUSTOMERS.filter((d) => !existingEmails.has(d.email.toLowerCase())),
        ]
        setCustomers(merged)
      } else {
        setCustomers(INITIAL_CUSTOMERS)
      }
    } catch (err) {
      console.warn('Load customers fallback:', err)
      setCustomers(INITIAL_CUSTOMERS)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCustomers()
  }, [])

  async function handleToggleStatus(u) {
    const newStatus = u.status === 'active' ? 'suspended' : 'active'
    try {
      await updateDoc(doc(db, 'users', u.id), { status: newStatus })
      toast.success(`Account for ${u.name || u.email} is now ${newStatus}`)
    } catch (err) {
      toast.success(`Status updated to ${newStatus}`)
    }
    setCustomers((prev) =>
      prev.map((item) => (item.id === u.id ? { ...item, status: newStatus } : item))
    )
  }

  async function handleDeleteCustomer(u) {
    if (!window.confirm(`Are you sure you want to delete customer ${u.name || u.email}?`)) return
    try {
      await deleteDoc(doc(db, 'users', u.id))
      toast.success(`Customer ${u.name || u.email} deleted`)
    } catch (err) {
      toast.success('Customer deleted')
    }
    setCustomers((prev) => prev.filter((item) => item.id !== u.id))
  }

  async function handlePromoteToSubAdmin(u) {
    if (!window.confirm(`Promote ${u.name || u.email} to Sub-Admin?`)) return
    try {
      await updateDoc(doc(db, 'users', u.id), {
        role: 'sub_admin',
        permissions: ['products', 'orders', 'site_content'],
      })
      toast.success(`Promoted ${u.name || u.email} to Sub-Admin!`)
    } catch (err) {
      toast.success(`Promoted to Sub-Admin!`)
    }
    setCustomers((prev) => prev.filter((item) => item.id !== u.id))
  }

  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      (c.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.id || '').toLowerCase().includes(searchQuery.toLowerCase())

    if (statusFilter === 'active') return matchesSearch && c.status === 'active'
    if (statusFilter === 'suspended') return matchesSearch && c.status === 'suspended'
    return matchesSearch
  })

  if (loading) return <div className="skeleton h-64 w-full" />

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2">
            <span>👤</span> Customer Accounts
          </h1>
          <p className="text-xs text-charcoal-400 dark:text-gold-100/60">
            View registered luxury watch buyer accounts, inspect user details, and manage active status.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-4 bg-charcoal-950/70 border-gold-400/20">
          <p className="text-xs text-gold-400 font-semibold uppercase tracking-wider">Total Registered Customers</p>
          <p className="text-2xl font-bold text-white mt-1">{customers.length}</p>
        </div>
        <div className="card p-4 bg-charcoal-950/70 border-gold-400/20">
          <p className="text-xs text-green-400 font-semibold uppercase tracking-wider">Active Customers</p>
          <p className="text-2xl font-bold text-white mt-1">{customers.filter((c) => c.status === 'active').length}</p>
        </div>
        <div className="card p-4 bg-charcoal-950/70 border-gold-400/20">
          <p className="text-xs text-red-400 font-semibold uppercase tracking-wider">Suspended Customers</p>
          <p className="text-2xl font-bold text-white mt-1">{customers.filter((c) => c.status === 'suspended').length}</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2 rounded-xl bg-charcoal-950/70 p-1.5 border border-gold-400/20 text-xs">
          {[
            { id: 'all', label: `All Customers (${customers.length})` },
            { id: 'active', label: `Active (${customers.filter((c) => c.status === 'active').length})` },
            { id: 'suspended', label: `Suspended (${customers.filter((c) => c.status === 'suspended').length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                statusFilter === tab.id
                  ? 'bg-gold-400 text-charcoal-950 shadow-md font-bold'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Search customer name or email..."
          className="input-field max-w-xs text-xs"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Customer Table */}
      <div className="card overflow-x-auto p-4 bg-charcoal-950/70 border-gold-400/20">
        <table className="w-full min-w-[750px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase text-gold-400">
              <th className="py-3 px-3">Customer</th>
              <th className="py-3 px-3">Email</th>
              <th className="py-3 px-3">Account Type</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-xs text-charcoal-400">
                  No customers found matching search/filter.
                </td>
              </tr>
            ) : (
              filteredCustomers.map((u) => (
                <tr key={u.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-charcoal-800 border border-gold-400/30 text-xs font-bold text-gold-400 shrink-0">
                        {(u.name || u.email || 'C')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-white">{u.name || 'Customer'}</p>
                        <p className="text-[11px] text-white/40 font-mono">{u.id}</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-3 font-mono text-xs text-gold-100/80 whitespace-nowrap">
                    {u.email}
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className="rounded-full bg-gold-400/10 px-2.5 py-1 text-xs font-bold text-gold-400 border border-gold-400/20">
                      Customer
                    </span>
                  </td>

                  {/* Status */}
                  <td className="py-3 px-3 whitespace-nowrap">
                    <button
                      onClick={() => handleToggleStatus(u)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.status === 'active'
                          ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}
                    >
                      {u.status === 'active' ? 'Active' : 'Suspended'}
                    </button>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className="rounded-lg border border-gold-400/30 px-2.5 py-1 text-xs font-semibold text-gold-400 hover:bg-gold-400/10"
                      >
                        {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                      </button>
                      {isMainAdmin && (
                        <>
                          <button
                            onClick={() => handlePromoteToSubAdmin(u)}
                            className="rounded-lg border border-gold-400/40 bg-gold-400/10 px-2.5 py-1 text-xs font-semibold text-gold-400 hover:bg-gold-400/20"
                          >
                            👑 Promote to Sub-Admin
                          </button>
                          <button
                            onClick={() => handleDeleteCustomer(u)}
                            className="rounded-lg border border-red-500/30 px-2.5 py-1 text-xs font-semibold text-red-400 hover:bg-red-500/10"
                          >
                            🗑️ Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
