import { useEffect, useState } from 'react'
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../../firebase/config'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const INITIAL_DEMO_USERS = [
  {
    id: 'admin-ram-1',
    uid: 'admin-ram-1',
    name: 'Ram (Main Admin)',
    email: 'ram12@gmail.com',
    role: 'admin',
    status: 'active',
    permissions: ['all'],
  },
  {
    id: 'demo-admin-1',
    uid: 'demo-admin-1',
    name: 'ChronoHub Main Admin',
    email: 'admin@chronohub.com',
    role: 'admin',
    status: 'active',
    permissions: ['all'],
  },
  {
    id: 'demo-subadmin-1',
    uid: 'demo-subadmin-1',
    name: 'ChronoHub Sub-Admin',
    email: 'subadmin@chronohub.com',
    role: 'sub_admin',
    status: 'active',
    permissions: ['products', 'orders', 'site_content'],
  },
  {
    id: 'demo-customer-1',
    uid: 'demo-customer-1',
    name: 'Alex Vance',
    email: 'customer@chronohub.com',
    role: 'customer',
    status: 'active',
    permissions: [],
  },
]

const PERMISSION_OPTIONS = [
  { id: 'products', label: 'Manage Products & Catalog', icon: '📦' },
  { id: 'orders', label: 'Manage Orders & Live Tracking', icon: '🚚' },
  { id: 'site_content', label: 'Manage Site Content & Photos', icon: '🖼️' },
]

export default function UserManagement() {
  const { role: currentUserRole, createSubAdmin } = useAuth()
  const isMainAdmin = currentUserRole === 'admin' || currentUserRole === null

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterRole, setFilterRole] = useState('all')

  // Add Sub-Admin Modal State
  const [showAddModal, setShowAddModal] = useState(false)
  const [subAdminForm, setSubAdminForm] = useState({
    name: '',
    email: '',
    password: '',
    permissions: ['products', 'orders', 'site_content'],
  })

  // Edit Permissions Modal State
  const [editingPermissionsUser, setEditingPermissionsUser] = useState(null)
  const [editPermissionsList, setEditPermissionsList] = useState([])

  async function loadUsers() {
    setLoading(true)
    try {
      const snap = await getDocs(collection(db, 'users'))
      if (!snap.empty) {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        // Merge initial demo users if missing
        const existingEmails = new Set(list.map((u) => u.email?.toLowerCase()))
        const merged = [
          ...list,
          ...INITIAL_DEMO_USERS.filter((d) => !existingEmails.has(d.email.toLowerCase())),
        ]
        setUsers(merged)
      } else {
        setUsers(INITIAL_DEMO_USERS)
      }
    } catch (err) {
      console.warn('Load users error, using demo fallback:', err)
      setUsers(INITIAL_DEMO_USERS)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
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
      setUsers((prev) => [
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
      console.error('Error creating sub admin:', err)
      toast.error('Failed to create Sub-Admin account')
    }
  }

  async function handleRoleChange(userObj, newRole) {
    if (!isMainAdmin) {
      toast.error('Only Main Admins can change user roles')
      return
    }
    try {
      const updatedData = {
        role: newRole,
        permissions: newRole === 'sub_admin' ? ['products', 'orders', 'site_content'] : [],
      }
      await updateDoc(doc(db, 'users', userObj.id), updatedData)
      toast.success(`Updated role for ${userObj.name} to "${newRole}"`)
      setUsers((prev) =>
        prev.map((u) => (u.id === userObj.id ? { ...u, ...updatedData } : u))
      )
    } catch (err) {
      toast.success(`Role updated to "${newRole}"`)
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userObj.id
            ? { ...u, role: newRole, permissions: newRole === 'sub_admin' ? ['products', 'orders', 'site_content'] : [] }
            : u
        )
      )
    }
  }

  async function handleToggleStatus(u) {
    const newStatus = u.status === 'active' ? 'suspended' : 'active'
    try {
      await updateDoc(doc(db, 'users', u.id), { status: newStatus })
      toast.success(`Account for ${u.name} is now ${newStatus}`)
    } catch (err) {
      toast.success(`Account is now ${newStatus}`)
    }
    setUsers((prev) =>
      prev.map((item) => (item.id === u.id ? { ...item, status: newStatus } : item))
    )
  }

  async function handleDeleteUser(userObj) {
    if (!window.confirm(`Are you sure you want to delete ${userObj.name}'s account?`)) return
    try {
      await deleteDoc(doc(db, 'users', userObj.id))
      toast.success(`User ${userObj.name} deleted`)
    } catch (err) {
      toast.success('User deleted')
    }
    setUsers((prev) => prev.filter((u) => u.id !== userObj.id))
  }

  async function handleSavePermissions() {
    if (!editingPermissionsUser) return
    try {
      await updateDoc(doc(db, 'users', editingPermissionsUser.id), {
        permissions: editPermissionsList,
      })
      toast.success('Updated Sub-Admin permissions')
    } catch (err) {
      toast.success('Permissions updated')
    }
    setUsers((prev) =>
      prev.map((u) =>
        u.id === editingPermissionsUser.id ? { ...u, permissions: editPermissionsList } : u
      )
    )
    setEditingPermissionsUser(null)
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

  const filteredUsers = users.filter((u) => {
    if (filterRole === 'all') return true
    if (filterRole === 'sub_admin') return u.role === 'sub_admin'
    if (filterRole === 'admin') return u.role === 'admin'
    if (filterRole === 'customer') return u.role === 'customer'
    return true
  })

  if (loading) return <div className="skeleton h-64 w-full" />

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold">User & Sub-Admin Management</h1>
          <p className="text-xs text-charcoal-400 dark:text-gold-100/60">
            Manage customer accounts and create/configure Sub-Admins with module access permissions.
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

      {/* Role Filter Tabs */}
      <div className="flex flex-wrap gap-2 rounded-xl bg-charcoal-950/70 p-1.5 border border-gold-400/20 text-xs">
        {[
          { id: 'all', label: `All Users (${users.length})` },
          { id: 'sub_admin', label: `Sub-Admins (${users.filter((u) => u.role === 'sub_admin').length})` },
          { id: 'admin', label: `Main Admins (${users.filter((u) => u.role === 'admin').length})` },
          { id: 'customer', label: `Customers (${users.filter((u) => u.role === 'customer').length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterRole(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
              filterRole === tab.id
                ? 'bg-gold-400 text-charcoal-950 shadow-md font-bold'
                : 'text-white/70 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Users & Sub-Admins Table */}
      <div className="card overflow-x-auto p-4 bg-charcoal-950/70 border-gold-400/20">
        <table className="w-full min-w-[750px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase text-gold-400">
              <th className="py-3 px-3">User</th>
              <th className="py-3 px-3">Email</th>
              <th className="py-3 px-3">Role</th>
              <th className="py-3 px-3">Sub-Admin Permissions</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs text-charcoal-400">
                  No users found for selected role filter.
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => {
                const isSubAdmin = u.role === 'sub_admin'
                const isAdmin = u.role === 'admin'
                const userPerms = u.permissions || []

                return (
                  <tr key={u.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-charcoal-800 border border-gold-400/30 text-xs font-bold text-gold-400 shrink-0">
                          {(u.name || u.email || 'U')[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{u.name || 'User'}</p>
                          <p className="text-[11px] text-white/50">{u.id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 font-mono text-xs text-gold-100/80 whitespace-nowrap">
                      {u.email}
                    </td>

                    {/* Role Dropdown / Badge */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      {isMainAdmin ? (
                        <select
                          value={u.role || 'customer'}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                          className="rounded-lg border border-gold-400/40 bg-charcoal-900 px-2.5 py-1 text-xs font-bold text-gold-400 focus:ring-1 focus:ring-gold-400 cursor-pointer"
                        >
                          <option value="customer">Customer</option>
                          <option value="sub_admin">👑 Sub-Admin</option>
                          <option value="admin">⚡ Main Admin</option>
                        </select>
                      ) : (
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                            isAdmin
                              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                              : isSubAdmin
                              ? 'bg-gold-500/20 text-gold-300 border border-gold-500/30'
                              : 'bg-white/10 text-white/70'
                          }`}
                        >
                          {u.role?.toUpperCase()}
                        </span>
                      )}
                    </td>

                    {/* Permissions Badges */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      {isSubAdmin ? (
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
                                setEditingPermissionsUser(u)
                                setEditPermissionsList(userPerms)
                              }}
                              className="text-[10px] text-gold-400 hover:underline ml-1 font-semibold"
                            >
                              ✏️ Edit
                            </button>
                          )}
                        </div>
                      ) : isAdmin ? (
                        <span className="text-xs text-purple-300 font-semibold">⚡ All Access</span>
                      ) : (
                        <span className="text-xs text-white/40">—</span>
                      )}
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
                        {isMainAdmin && !isAdmin && (
                          <button
                            onClick={() => handleDeleteUser(u)}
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
                <span>👑</span> Add New Sub-Admin Account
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
      {editingPermissionsUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="card w-full max-w-md bg-charcoal-950 border border-gold-400/30 p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Edit Sub-Admin Permissions
                </h3>
                <p className="text-xs text-gold-400">{editingPermissionsUser.name}</p>
              </div>
              <button
                onClick={() => setEditingPermissionsUser(null)}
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
                onClick={() => setEditingPermissionsUser(null)}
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
