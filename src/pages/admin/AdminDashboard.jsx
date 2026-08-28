import { Routes, Route, Navigate } from 'react-router-dom'
import DashboardShell from '../../components/layout/DashboardShell'
import SubAdminManagement from './SubAdminManagement'
import CustomerManagement from './CustomerManagement'
import AdminProducts from './AdminProducts'
import AdminOrders from './AdminOrders'
import RevenueAnalytics from './RevenueAnalytics'
import SiteContentManagement from './SiteContentManagement'
import { useAuth } from '../../context/AuthContext'

const ALL_LINKS = [
  { to: '/admin', end: true, label: 'Overview', perm: 'overview' },
  { to: '/admin/site-content', label: 'Site Content & Photos', perm: 'site_content' },
  { to: '/admin/products', label: 'Manage Products', perm: 'products' },
  { to: '/admin/orders', label: 'Manage Orders', perm: 'orders' },
  { to: '/admin/sub-admins', label: 'Sub-Admins', perm: 'sub_admins' },
  { to: '/admin/customers', label: 'Customers', perm: 'customers' },
]

export default function AdminDashboard() {
  const { role, profile } = useAuth()
  const isSubAdmin = role === 'sub_admin'
  const userPermissions = profile?.permissions || ['products', 'orders', 'site_content']

  const links = ALL_LINKS.filter((item) => {
    if (item.perm === 'overview') return true
    if (item.perm === 'sub_admins') return !isSubAdmin // Only Main Admin can manage Sub-Admins
    if (item.perm === 'customers') return !isSubAdmin // Only Main Admin can manage Customer accounts
    if (isSubAdmin) return userPermissions.includes(item.perm)
    return true
  })

  return (
    <Routes>
      <Route element={<DashboardShell title={isSubAdmin ? "Sub-Admin Control Panel" : "Admin Control Panel"} links={links} />}>
        <Route index element={<RevenueAnalytics />} />
        <Route path="site-content" element={<SiteContentManagement />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="sub-admins" element={<SubAdminManagement />} />
        <Route path="customers" element={<CustomerManagement />} />
        <Route path="users" element={<Navigate to="/admin/customers" replace />} />
      </Route>
    </Routes>
  )
}
