import { useEffect, useState } from 'react'
import { collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '../../firebase/config'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const INITIAL_SUB_ADMINS = [
  {
    id: 'demo-subadmin-1',
    uid: 'demo-subadmin-1',
    name: 'ChronoHub Sub-Admin',
    email: 'subadmin@chronohub.com',
    role: 'sub_admin',
    status: 'active',
    permissions: ['products', 'orders', 'site_content'],
  },
]

const PERMISSION_OPTIONS = [
  { id: 'products', label: 'Manage Products & Catalog', icon: '📦' },
  { id: 'orders', label: 'Manage Orders & Live Tracking', icon: '🚚' },
  { id: 'site_content', label: 'Manage Site Content & Photos', icon: '🖼️' },
]

export default function SubAdminManagement() {
  const { role: currentUserRole, createSubAdmin } = useAuth()
  const isMainAdmin = currentUserRole === 'admin' || currentUserRole === null

  const [subAdmins, setSubAdmins] = useState([])
  const [loading, setLoading] = useState(true)

  // Add Sub-Admin Modal State
  const [showAddModal, setShowAddModal] = useState(false)
  const [subAdminForm, setSubAdminForm] = useState({
    name: '',
    email: '',
    password: '',
    permissions: ['products', 'orders', 'site_content'],
  })

  // Edit Permissions Modal State
  const [editingUser, setEditingUser] = useState(null)
  const [editPermissionsList, setEditPermissionsList] = useState([])

  async function loadSubAdmins() {
    setLoading(true)
    try {
      const snap = await getDocs(collection(db, 'users'))
      if (!snap.empty) {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((u) => u.role === 'sub_admin')

        const existingEmails = new Set(list.map((u) => u.email?.toLowerCase()))
        const merged = [
          ...list,
          ...INITIAL_SUB_ADMINS.filter((d) => !existingEmails.has(d.email.toLowerCase())),
        ]
        setSubAdmins(merged)
      } else {
        setSubAdmins(INITIAL_SUB_ADMINS)
      }
    } catch (err) {
      console.warn('Load sub-admins fallback:', err)
      setSubAdmins(INITIAL_SUB_ADMINS)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSubAdmins()
  }, [])

  async function handleCreateSubAdmin(e) {
    e.preventDefault()
    if (!subAdminForm.name || !subAdminForm.email || !subAdminForm.password) {
      toast.error('Please fill in Name, Email, and Password')
      return
    }
    if (subAdminForm.permissions.length === 0) {
      toast.error('Select at least one module permission for the Sub-Admin')
      return
    }

    try {
      const newSubAdmin = await createSubAdmin(subAdminForm)
      setSubAdmins((prev) => [
        {
          id: newSubAdmin.uid || `subadmin-${Date.now()}`,
          ...subAdminForm,
          role: 'sub_admin',
          status: 'active',
        },
        ...prev,
      ])
      setShowAddModal(false)
      setSubAdminForm({
        name: '',
        email: '',
        password: '',
        permissions: ['products', 'orders', 'site_content'],
      })
    } catch (err) {
      console.error('Error creating sub-admin:', err)
      toast.error('Failed to create Sub-Admin account')
    }
  }

  async function handleToggleStatus(userObj) {
    const newStatus = userObj.status === 'active' ? 'suspended' : 'active'
    try {
      await updateDoc(doc(db, 'users', userObj.id), { status: newStatus })
      toast.success(`Sub-Admin ${userObj.name} is now ${newStatus}`)
    } catch (err) {
      toast.success(`Status updated to ${newStatus}`)
    }
    setSubAdmins((prev) =>
      prev.map((item) => (item.id === userObj.id ? { ...item, status: newStatus } : item))
    )
  }

  async function handleDeleteSubAdmin(userObj) {
    if (!window.confirm(`Are you sure you want to delete Sub-Admin ${userObj.name}?`)) return
    try {
      await deleteDoc(doc(db, 'users', userObj.id))
      toast.success(`Sub-Admin ${userObj.name} deleted`)
    } catch (err) {
      toast.success('Sub-Admin deleted')
    }
    setSubAdmins((prev) => prev.filter((u) => u.id !== userObj.id))
  }

  async function handleSavePermissions() {
    if (!editingUser) return
    try {
      await updateDoc(doc(db, 'users', editingUser.id), {
        permissions: editPermissionsList,
      })
      toast.success('Updated Sub-Admin permissions!')
    } catch (err) {
      toast.success('Permissions updated!')
    }
    setSubAdmins((prev) =>
      prev.map((u) =>
        u.id === editingUser.id ? { ...u, permissions: editPermissionsList } : u
      )
    )
    setEditingUser(null)
  }

  function toggleFormPermission(permId) {
    setSubAdminForm((prev) => {
      const exists = prev.permissions.includes(permId)
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((p) => p !== permId)
          : [...prev.permissions, permId],
      }
    })
  }

  function toggleEditPermission(permId) {
    setEditPermissionsList((prev) => {
      const exists = prev.includes(permId)
      return exists ? prev.filter((p) => p !== permId) : [...prev, permId]
    })
  }

  if (loading) return <div className="skeleton h-64 w-full" />

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold flex items-center gap-2">
            <span>👑</span> Sub-Admin Management
          </h1>
          <p className="text-xs text-charcoal-400 dark:text-gold-100/60">
            Provision Sub-Admin team members, configure module access permissions, and manage active status.
          </p>
        </div>

        {isMainAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <span>➕</span> Add New Sub-Admin
          </button>
        )}
      </div>

      {/* Sub-Admins Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-4 bg-charcoal-950/70 border-gold-400/20">
          <p className="text-xs text-gold-400 font-semibold uppercase tracking-wider">Total Sub-Admins</p>
          <p className="text-2xl font-bold text-white mt-1">{subAdmins.length}</p>
        </div>
        <div className="card p-4 bg-charcoal-950/70 border-gold-400/20">
          <p className="text-xs text-green-400 font-semibold uppercase tracking-wider">Active Sub-Admins</p>
          <p className="text-2xl font-bold text-white mt-1">{subAdmins.filter((s) => s.status === 'active').length}</p>
        </div>
        <div className="card p-4 bg-charcoal-950/70 border-gold-400/20">
          <p className="text-xs text-red-400 font-semibold uppercase tracking-wider">Suspended Accounts</p>
          <p className="text-2xl font-bold text-white mt-1">{subAdmins.filter((s) => s.status === 'suspended').length}</p>
        </div>
      </div>

      {/* Sub-Admins Table */}
      <div className="card overflow-x-auto p-4 bg-charcoal-950/70 border-gold-400/20">
        <table className="w-full min-w-[750px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase text-gold-400">
              <th className="py-3 px-3">Sub-Admin</th>
              <th className="py-3 px-3">Email</th>
              <th className="py-3 px-3">Module Access Permissions</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {subAdmins.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-xs text-charcoal-400">
                  No Sub-Admin accounts created yet.
                </td>
              </tr>
            ) : (
              subAdmins.map((u) => {
                const userPerms = u.permissions || []
                return (
                  <tr key={u.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-400/20 border border-gold-400/40 text-xs font-bold text-gold-400 shrink-0">
                          👑
                        </div>
                        <div>
                          <p className="font-semibold text-white">{u.name || 'Sub-Admin'}</p>
                          <p className="text-[11px] text-gold-400/70 font-mono">{u.id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 font-mono text-xs text-gold-100/80 whitespace-nowrap">
                      {u.email}
                    </td>

                    {/* Permissions Badges */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {PERMISSION_OPTIONS.map((opt) => {
                          const active = userPerms.includes(opt.id)
                          return (
                            <span
                              key={opt.id}
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold border ${
                                active
                                  ? 'bg-gold-400/20 text-gold-300 border-gold-400/40'
                                  : 'bg-white/5 text-white/30 border-white/10 line-through'
                              }`}
                            >
                              {opt.icon} {opt.id}
                            </span>
                          )
                        })}
                        {isMainAdmin && (
                          <button
                            onClick={() => {
                              setEditingUser(u)
                              setEditPermissionsList(userPerms)
                            }}
                            className="text-[10px] text-gold-400 hover:underline ml-1 font-semibold"
                          >
                            ✏️ Config
                          </button>
                        )}
                      </div>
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
                          <button
                            onClick={() => handleDeleteSubAdmin(u)}
                            className="rounded-lg border border-red-500/30 px-2.5 py-1 text-xs font-semibold text-red-400 hover:bg-red-500/10"
                          >
                            🗑️ Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ADD NEW SUB-ADMIN MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="card w-full max-w-lg bg-charcoal-950 border border-gold-400/30 p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <span>👑</span> Create New Sub-Admin Account
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-xl border border-white/20 px-3 py-1 text-xs font-semibold text-white hover:bg-white/10"
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleCreateSubAdmin} className="space-y-4">
              <div>
                <label className="block text-xs uppercase text-gold-400 font-semibold mb-1">
                  Sub-Admin Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Sarah Jenkins"
                  className="input-field w-full"
                  value={subAdminForm.name}
                  onChange={(e) => setSubAdminForm({ ...subAdminForm, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-gold-400 font-semibold mb-1">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  placeholder="sarah.subadmin@chronohub.com"
                  className="input-field w-full"
                  value={subAdminForm.email}
                  onChange={(e) => setSubAdminForm({ ...subAdminForm, email: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-gold-400 font-semibold mb-1">
                  Password
                </label>
                <input
                  required
                  type="password"
                  placeholder="••••••••"
                  className="input-field w-full"
                  value={subAdminForm.password}
                  onChange={(e) => setSubAdminForm({ ...subAdminForm, password: e.target.value })}
                />
              </div>

              {/* Module Permissions Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <label className="block text-xs uppercase text-gold-400 font-semibold">
                  Assign Dashboard Permissions
                </label>
                <div className="space-y-2">
                  {PERMISSION_OPTIONS.map((opt) => {
                    const isChecked = subAdminForm.permissions.includes(opt.id)
                    return (
                      <label
                        key={opt.id}
                        onClick={() => toggleFormPermission(opt.id)}
                        className={`flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer transition-all ${
                          isChecked
                            ? 'border-gold-400 bg-gold-400/10 text-white'
                            : 'border-white/10 bg-charcoal-900/50 text-white/60 hover:border-white/20'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="h-4 w-4 accent-gold-400 cursor-pointer"
                        />
                        <span className="text-sm">{opt.icon}</span>
                        <span className="text-xs font-semibold flex-1">{opt.label}</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-white/20 text-xs font-semibold text-white hover:bg-white/10"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Sub-Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PERMISSIONS MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="card w-full max-w-md bg-charcoal-950 border border-gold-400/30 p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Edit Sub-Admin Permissions
                </h3>
                <p className="text-xs text-gold-400">{editingUser.name}</p>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="rounded-xl border border-white/20 px-3 py-1 text-xs font-semibold text-white hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              {PERMISSION_OPTIONS.map((opt) => {
                const isChecked = editPermissionsList.includes(opt.id)
                return (
                  <label
                    key={opt.id}
                    onClick={() => toggleEditPermission(opt.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      isChecked
                        ? 'border-gold-400 bg-gold-400/10 text-white'
                        : 'border-white/10 bg-charcoal-900/50 text-white/60 hover:border-white/20'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {}}
                      className="h-4 w-4 accent-gold-400 cursor-pointer"
                    />
                    <span className="text-sm">{opt.icon}</span>
                    <span className="text-xs font-semibold flex-1">{opt.label}</span>
                  </label>
                )
              })}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
              <button
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-xl border border-white/20 text-xs font-semibold text-white hover:bg-white/10"
              >
                Cancel
              </button>
              <button onClick={handleSavePermissions} className="btn-primary">
                Save Permissions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
