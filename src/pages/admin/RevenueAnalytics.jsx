import { useEffect, useState } from 'react'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getAllOrders } from '../../services/orderService'

const COLORS = ['#c28d2e', '#83571e', '#e0bd6e', '#5a3b1e', '#a67122']

export default function RevenueAnalytics() {
  const [orders, setOrders] = useState([])
  useEffect(() => { getAllOrders().then(setOrders) }, [])

  const paidOrders = orders.filter((o) => o.paymentStatus === 'paid')
  const totalRevenue = paidOrders.reduce((s, o) => s + o.amount, 0)

  const byDay = {}
  paidOrders.forEach((o) => {
    const d = o.createdAt?.toDate ? o.createdAt.toDate() : new Date()
    const key = d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
    byDay[key] = (byDay[key] || 0) + o.amount
  })
  const revenueTrend = Object.entries(byDay).map(([date, amount]) => ({ date, amount }))

  const bySeller = {}
  paidOrders.forEach((o) => o.items.forEach((i) => { bySeller[i.sellerId] = (bySeller[i.sellerId] || 0) + i.price * i.qty }))
  const sellerShare = Object.entries(bySeller).map(([sellerId, amount]) => ({ name: sellerId.slice(0, 6), value: amount })).slice(0, 6)

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Revenue Analytics</h1>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="card p-4"><p className="text-xs text-charcoal-400">Total Revenue</p><p className="mt-1 text-2xl font-bold">₹{totalRevenue.toLocaleString('en-IN')}</p></div>
        <div className="card p-4"><p className="text-xs text-charcoal-400">Orders</p><p className="mt-1 text-2xl font-bold">{orders.length}</p></div>
        <div className="card p-4"><p className="text-xs text-charcoal-400">Paid Orders</p><p className="mt-1 text-2xl font-bold">{paidOrders.length}</p></div>
        <div className="card p-4"><p className="text-xs text-charcoal-400">Avg Order Value</p><p className="mt-1 text-2xl font-bold">₹{paidOrders.length ? Math.round(totalRevenue / paidOrders.length).toLocaleString('en-IN') : 0}</p></div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="text-sm font-semibold">Platform Revenue Trend</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="amount" fill="#c28d2e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold">Revenue by Seller</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sellerShare} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                  {sellerShare.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip /><Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
