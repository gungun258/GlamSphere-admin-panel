import React, { useEffect, useState } from 'react'
import { Link } from 'react-router'
import axios from 'axios'
import { API_BASE_URL, IMAGE_URL } from '../../config'

function Dashboard() {
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    users: 0,
    contacts: 0,
    revenue: 0
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const [currentDateTime, setCurrentDateTime] = useState(new Date())

  // Modal State for Order Details Pop-up
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [modalOrderItems, setModalOrderItems] = useState([])
  const [modalLoading, setModalLoading] = useState(false)

  const handleViewOrder = (order) => {
    setSelectedOrder(order)
    setShowOrderModal(true)
    setModalLoading(true)
    axios.get(`${API_BASE_URL}/cart/orderitems/${order._id}`)
      .then(res => {
        setModalOrderItems(Array.isArray(res.data?.response) ? res.data.response : [])
        setModalLoading(false)
      })
      .catch(err => {
        console.error('Error fetching order items:', err)
        setModalOrderItems([])
        setModalLoading(false)
      })
  }

  useEffect(() => {
    const timer = setInterval(() => setCurrentDateTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const [allOrders, setAllOrders] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [chartMode, setChartMode] = useState('weekly') // 'weekly' | 'monthly'

  useEffect(() => {
    Promise.all([
      axios.get(`${API_BASE_URL}/product`).catch(() => ({ data: [] })),
      axios.get(`${API_BASE_URL}/order`).catch(() => ({ data: [] })),
      axios.get(`${API_BASE_URL}/user`).catch(() => ({ data: [] })),
      axios.get(`${API_BASE_URL}/contact`).catch(() => ({ data: [] }))
    ]).then(([prodRes, orderRes, userRes, contactRes]) => {
      const orders = Array.isArray(orderRes.data) ? orderRes.data : []
      const products = Array.isArray(prodRes.data) ? prodRes.data : []
      const users = Array.isArray(userRes.data) ? userRes.data : []
      const contacts = Array.isArray(contactRes.data) ? contactRes.data : []

      setAllOrders(orders)
      setAllUsers(users)

      const todayStr = new Date().toDateString()
      const todayOrders = orders.filter(ord => {
        const ordDate = ord.order_date ? new Date(ord.order_date) : (ord.createdAt ? new Date(ord.createdAt) : null)
        if (ordDate && !isNaN(ordDate.getTime())) {
          return ordDate.toDateString() === todayStr
        }
        try {
          if (ord._id) {
            const timestamp = new Date(parseInt(ord._id.toString().substring(0, 8), 16) * 1000)
            return timestamp.toDateString() === todayStr
          }
        } catch (e) {}
        return false
      })

      const todayRevenue = todayOrders.reduce((sum, ord) => sum + (Number(ord.amount) || 0), 0)

      setStats({
        products: products.length,
        orders: orders.length,
        users: users.length,
        contacts: contacts.length,
        revenue: todayRevenue
      })

      setRecentOrders(orders.slice(0, 5))
      setLoading(false)
    })
  }, [])

  // Generate chart data dynamically
  const getChartData = () => {
    const now = new Date()
    const points = []

    if (chartMode === 'weekly') {
      // Last 7 Days
      for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(now.getDate() - i)
        const dateStr = d.toDateString()
        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' })
        const shortDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

        const dayOrders = allOrders.filter(ord => {
          const ordDate = ord.order_date ? new Date(ord.order_date) : (ord.createdAt ? new Date(ord.createdAt) : null)
          if (ordDate && !isNaN(ordDate.getTime())) {
            return ordDate.toDateString() === dateStr
          }
          try {
            if (ord._id) {
              const timestamp = new Date(parseInt(ord._id.toString().substring(0, 8), 16) * 1000)
              return timestamp.toDateString() === dateStr
            }
          } catch (e) {}
          return false
        })

        const amount = dayOrders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0)
        points.push({ label: dayName, fullDate: shortDate, amount })
      }
    } else {
      // Last 6 Months
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const monthYearStr = `${d.getFullYear()}-${d.getMonth()}`
        const monthName = d.toLocaleDateString('en-US', { month: 'short' })

        const monthOrders = allOrders.filter(ord => {
          const ordDate = ord.order_date ? new Date(ord.order_date) : (ord.createdAt ? new Date(ord.createdAt) : null)
          if (ordDate && !isNaN(ordDate.getTime())) {
            return `${ordDate.getFullYear()}-${ordDate.getMonth()}` === monthYearStr
          }
          try {
            if (ord._id) {
              const timestamp = new Date(parseInt(ord._id.toString().substring(0, 8), 16) * 1000)
              return `${timestamp.getFullYear()}-${timestamp.getMonth()}` === monthYearStr
            }
          } catch (e) {}
          return false
        })

        const amount = monthOrders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0)
        points.push({ label: monthName, fullDate: `${monthName} ${d.getFullYear()}`, amount })
      }
    }

    return points
  }

  return (
    <div className="p-4 p-md-5">
      {/* Header Banner */}
      <div className="mb-3">
        <h2 className="fw-bold mb-1" style={{ color: '#53483F' }}>Admin Dashboard</h2>
        <p className="text-muted small mb-0">Overview of store performance, orders, and system metrics</p>
      </div>

      <hr className="my-3 text-secondary opacity-25" />

      {/* Date display left-aligned above KPIs */}
      <div className="d-flex align-items-center mb-3">
        <span className="badge bg-light text-dark border px-3 py-2 rounded-pill small fw-semibold shadow-sm">
          <i className="bi bi-calendar3 me-2 text-warning"></i>
          {currentDateTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      </div>

      {/* Metric Cards */}
      <div className="row g-3 mb-5">
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-3" style={{ background: '#FAF6F1' }}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-uppercase small text-muted fw-bold mb-1">Today's Revenue</p>
                <h3 className="fw-bold mb-0" style={{ color: '#53483F' }}>₹ {stats.revenue.toLocaleString()}</h3>
              </div>
              <div className="rounded-circle p-3 text-white" style={{ background: '#53483F' }}>
                <i className="bi bi-currency-rupee fs-4"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-3" style={{ background: '#FAF6F1' }}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-uppercase small text-muted fw-bold mb-1">Products</p>
                <h3 className="fw-bold mb-0" style={{ color: '#53483F' }}>{stats.products}</h3>
              </div>
              <div className="rounded-circle p-3 text-white" style={{ background: '#53483F' }}>
                <i className="bi bi-gem fs-4"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-3" style={{ background: '#FAF6F1' }}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-uppercase small text-muted fw-bold mb-1">Total Orders</p>
                <h3 className="fw-bold mb-0" style={{ color: '#53483F' }}>{stats.orders}</h3>
              </div>
              <div className="rounded-circle p-3 text-white" style={{ background: '#53483F' }}>
                <i className="bi bi-bag-check-fill fs-4"></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 p-3" style={{ background: '#FAF6F1' }}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <p className="text-uppercase small text-muted fw-bold mb-1">Users</p>
                <h3 className="fw-bold mb-0" style={{ color: '#53483F' }}>{stats.users}</h3>
              </div>
              <div className="rounded-circle p-3 text-white" style={{ background: '#53483F' }}>
                <i className="bi bi-people-fill fs-4"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Analytics Smooth Line Graph */}
      {(() => {
        const chartData = getChartData()
        const maxVal = Math.max(...chartData.map(d => d.amount), 1000)
        const totalPeriodRevenue = chartData.reduce((sum, d) => sum + d.amount, 0)

        // SVG Coordinate calculations
        const svgWidth = 650
        const svgHeight = 170
        const paddingX = 35
        const paddingY = 25

        const points = chartData.map((dp, idx) => {
          const x = paddingX + (idx / Math.max(chartData.length - 1, 1)) * (svgWidth - 2 * paddingX)
          const y = (svgHeight - paddingY) - (dp.amount / maxVal) * (svgHeight - 2 * paddingY)
          return { x, y, dp }
        })

        // Generate Smooth Cubic Bezier Path
        const getSmoothPath = (pts) => {
          if (!pts || pts.length === 0) return ''
          if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`
          let path = `M ${pts[0].x} ${pts[0].y}`
          for (let i = 0; i < pts.length - 1; i++) {
            const p0 = pts[i === 0 ? i : i - 1]
            const p1 = pts[i]
            const p2 = pts[i + 1]
            const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1]

            const cp1x = p1.x + (p2.x - p0.x) / 6
            const cp1y = p1.y + (p2.y - p0.y) / 6
            const cp2x = p2.x - (p3.x - p1.x) / 6
            const cp2y = p2.y - (p3.y - p1.y) / 6

            path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`
          }
          return path
        }

        const linePath = getSmoothPath(points)
        const areaPath = `${linePath} L ${points[points.length - 1].x} ${svgHeight - paddingY} L ${points[0].x} ${svgHeight - paddingY} Z`

        return (
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-5" style={{ background: '#FFFFFF' }}>
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
              <div>
                <h5 className="fw-bold mb-1" style={{ color: '#53483F' }}>
                  <i className="bi bi-graph-up-arrow me-2 text-warning"></i>
                  Revenue Analytics
                </h5>
                <p className="text-muted small mb-0">
                  Total {chartMode === 'weekly' ? 'Weekly' : 'Monthly'} Earnings: <strong style={{ color: '#53483F' }}>₹ {totalPeriodRevenue.toLocaleString()}</strong>
                </p>
              </div>

              {/* View Toggle (Weekly / Monthly) */}
              <div className="d-flex align-items-center gap-2 bg-light p-1 rounded-pill border shadow-sm">
                <button
                  type="button"
                  className={`btn btn-sm rounded-pill px-3 fw-semibold ${chartMode === 'weekly' ? 'btn-dark shadow-sm' : 'btn-light text-secondary border-0'}`}
                  onClick={() => setChartMode('weekly')}
                >
                  Weekly
                </button>
                <button
                  type="button"
                  className={`btn btn-sm rounded-pill px-3 fw-semibold ${chartMode === 'monthly' ? 'btn-dark shadow-sm' : 'btn-light text-secondary border-0'}`}
                  onClick={() => setChartMode('monthly')}
                >
                  Monthly
                </button>
              </div>
            </div>

            {/* Custom Natural SVG Curved Graph */}
            <div className="position-relative pt-3 pb-2" style={{ minHeight: '230px' }}>
              {/* Y-Axis scale labels */}
              <div className="d-flex flex-column justify-content-between position-absolute top-0 bottom-0 start-0 text-muted small pe-2" style={{ fontSize: '11px', width: '65px', paddingTop: '20px', paddingBottom: '35px' }}>
                <span>₹ {Math.round(maxVal).toLocaleString()}</span>
                <span>₹ {Math.round(maxVal * 0.75).toLocaleString()}</span>
                <span>₹ {Math.round(maxVal * 0.5).toLocaleString()}</span>
                <span>₹ {Math.round(maxVal * 0.25).toLocaleString()}</span>
                <span>₹ 0</span>
              </div>

              {/* Line Graph Canvas Container */}
              <div className="ms-5 ps-3 position-relative" style={{ height: '180px' }}>
                <svg 
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
                  className="w-100 h-100 overflow-visible"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="naturalRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#53483F" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#53483F" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid Lines */}
                  {[0.12, 0.38, 0.64, 0.88].map((ratio, gIdx) => (
                    <line 
                      key={gIdx} 
                      x1={paddingX} 
                      y1={svgHeight * ratio} 
                      x2={svgWidth - paddingX} 
                      y2={svgHeight * ratio} 
                      stroke="#f1f3f5" 
                      strokeDasharray="4 4" 
                      strokeWidth="1"
                    />
                  ))}

                  {/* Smooth Gradient Area Fill */}
                  <path d={areaPath} fill="url(#naturalRevenueGradient)" />

                  {/* Smooth Curved Line Going Up and Down */}
                  <path 
                    d={linePath} 
                    fill="none" 
                    stroke="#53483F" 
                    strokeWidth="3.5" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                  />

                  {/* Clean Data Point Circles */}
                  {points.map((p, idx) => (
                    <g key={idx}>
                      <circle 
                        cx={p.x} 
                        cy={p.y} 
                        r="5" 
                        fill="#53483F" 
                        stroke="#FAF6F1" 
                        strokeWidth="2" 
                      />
                    </g>
                  ))}
                </svg>

                {/* Clean Floating Amount Badges */}
                {points.map((p, idx) => (
                  <div 
                    key={idx}
                    className="position-absolute text-center"
                    style={{
                      left: `${(p.x / svgWidth) * 100}%`,
                      top: `${(p.y / svgHeight) * 100}%`,
                      transform: 'translate(-50%, -135%)',
                      pointerEvents: 'none'
                    }}
                  >
                    <span 
                      className="badge shadow-sm fw-semibold" 
                      style={{ 
                        fontSize: '10px', 
                        padding: '3px 7px',
                        background: p.dp.amount > 0 ? '#53483F' : '#f8f9fa',
                        color: p.dp.amount > 0 ? '#ffffff' : '#6c757d',
                        border: '1px solid rgba(0,0,0,0.08)'
                      }}
                    >
                      ₹{p.dp.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              {/* X-Axis Labels (Days / Months) */}
              <div className="ms-5 ps-3 d-flex justify-content-between text-muted pt-2" style={{ fontSize: '12px' }}>
                {chartData.map((dp, idx) => (
                  <div key={idx} className="text-center flex-grow-1 fw-bold" style={{ color: '#53483F' }}>
                    <div>{dp.label}</div>
                    <div className="text-muted fw-normal" style={{ fontSize: '10px' }}>{dp.fullDate}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      })()}

      {/* Recent Orders & User Status Pie Chart Section */}
      <div className="row g-4">
        {/* Recent Orders Table */}
        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0" style={{ color: '#53483F' }}>Recent Orders</h5>
              <Link to="/admin/orders" className="btn btn-sm btn-outline-dark rounded-pill">View All Orders</Link>
            </div>
            {recentOrders.length > 0 ? (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Amount</th>
                      <th>Order Date</th>
                      <th>Status</th>
                      <th>Detail</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((ord, idx) => (
                      <tr key={idx}>
                        <td className="fw-bold">₹ {ord.amount}</td>
                        <td>{ord.order_date ? new Date(ord.order_date).toLocaleDateString() : 'N/A'}</td>
                        <td>
                          <span className={`badge ${ord.status === 'Delivered' ? 'bg-success' : ord.status === 'Dispatched' ? 'bg-info text-dark' : 'bg-warning text-dark'}`}>
                            {ord.status}
                          </span>
                        </td>
                        <td>
                          <button 
                            type="button" 
                            className="btn btn-sm btn-light border shadow-sm"
                            onClick={() => handleViewOrder(ord)}
                          >
                            <i className="bi bi-eye me-1"></i> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center text-muted py-4">No recent orders.</div>
            )}
          </div>
        </div>

        {/* User Status Pie / Donut Chart */}
        {(() => {
          const totalUsers = allUsers.length || stats.users || 0
          const suspendedUsers = allUsers.filter(u => u.status === 'suspended' || u.status === 'blocked').length
          const activeUsers = Math.max(totalUsers - suspendedUsers, 0)

          const activePct = totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 100
          const suspendedPct = totalUsers > 0 ? Math.round((suspendedUsers / totalUsers) * 100) : 0

          const circumference = 345.57 // 2 * PI * 55
          const activeDash = (activePct / 100) * circumference
          const suspendedDash = (suspendedPct / 100) * circumference

          return (
            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
                <h5 className="fw-bold mb-3" style={{ color: '#53483F' }}>
                  <i className="bi bi-pie-chart-fill me-2 text-warning"></i>
                  User Status
                </h5>

                <div className="d-flex flex-column align-items-center justify-content-between my-auto">
                  {/* SVG Donut Chart */}
                  <div className="position-relative d-flex align-items-center justify-content-center my-3" style={{ width: '160px', height: '160px' }}>
                    <svg viewBox="0 0 160 160" className="w-100 h-100" style={{ transform: 'rotate(-90deg)' }}>
                      {/* Background Circle */}
                      <circle
                        cx="80"
                        cy="80"
                        r="55"
                        fill="transparent"
                        stroke="#f8f9fa"
                        strokeWidth="18"
                      />
                      {/* Active Arc */}
                      <circle
                        cx="80"
                        cy="80"
                        r="55"
                        fill="transparent"
                        stroke="#198754"
                        strokeWidth="18"
                        strokeDasharray={`${activeDash} ${circumference}`}
                        strokeDashoffset="0"
                        style={{ transition: 'stroke-dasharray 0.8s ease' }}
                      />
                      {/* Suspended Arc */}
                      {suspendedUsers > 0 && (
                        <circle
                          cx="80"
                          cy="80"
                          r="55"
                          fill="transparent"
                          stroke="#dc3545"
                          strokeWidth="18"
                          strokeDasharray={`${suspendedDash} ${circumference}`}
                          strokeDashoffset={-activeDash}
                          style={{ transition: 'stroke-dasharray 0.8s ease' }}
                        />
                      )}
                    </svg>

                    {/* Center Count */}
                    <div className="position-absolute text-center">
                      <div className="fw-bold h4 mb-0" style={{ color: '#53483F' }}>{totalUsers}</div>
                      <div className="text-muted small" style={{ fontSize: '11px' }}>Total Users</div>
                    </div>
                  </div>

                  {/* Legend Indicators */}
                  <div className="w-100 mt-3 pt-3 border-top">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center">
                        <span className="rounded-circle me-2" style={{ width: '10px', height: '10px', background: '#198754' }}></span>
                        <span className="fw-semibold text-dark small">Active Users</span>
                      </div>
                      <div className="fw-bold small text-dark">
                        {activeUsers} <span className="text-muted fw-normal">({activePct}%)</span>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center">
                      <div className="d-flex align-items-center">
                        <span className="rounded-circle me-2" style={{ width: '10px', height: '10px', background: '#dc3545' }}></span>
                        <span className="fw-semibold text-dark small">Suspended Users</span>
                      </div>
                      <div className="fw-bold small text-dark">
                        {suspendedUsers} <span className="text-muted fw-normal">({suspendedPct}%)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })()}
      </div>

      {/* Order Details Pop-up Modal */}
      {showOrderModal && selectedOrder && (
        <div 
          className="modal fade show d-block" 
          tabIndex="-1" 
          style={{ background: 'rgba(0, 0, 0, 0.55)', backdropFilter: 'blur(3px)', zIndex: 1050 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
              <div className="modal-header text-white px-4 py-3" style={{ background: '#53483F' }}>
                <h5 className="modal-title fw-bold d-flex align-items-center mb-0">
                  <i className="bi bi-receipt me-2 text-warning"></i>
                  Order Details <span className="badge bg-warning text-dark ms-2 fs-6 font-monospace">#{selectedOrder._id?.slice(-6)}</span>
                </h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setShowOrderModal(false)}
                ></button>
              </div>

              <div className="modal-body p-4" style={{ background: '#FAF6F1' }}>
                {modalLoading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-dark" role="status"></div>
                    <p className="mt-2 text-muted small">Loading order details...</p>
                  </div>
                ) : (
                  <div className="row g-4">
                    {/* Order Items */}
                    <div className="col-12 col-md-7">
                      <div className="card border-0 shadow-sm rounded-3 p-3 h-100 bg-white">
                        <h6 className="fw-bold mb-3 border-bottom pb-2" style={{ color: '#53483F' }}>
                          <i className="bi bi-bag-check me-2 text-warning"></i>Ordered Items
                        </h6>
                        {modalOrderItems.length > 0 ? (
                          <div className="d-flex flex-column gap-3">
                            {modalOrderItems.map((item, i) => (
                              <div key={i} className="d-flex align-items-center p-2 rounded-3 border bg-light">
                                {item.product?.image ? (
                                  <img 
                                    src={`${IMAGE_URL}${item.product.image}`} 
                                    alt={item.product?.title}
                                    className="rounded-2 me-3 object-fit-cover" 
                                    style={{ width: '55px', height: '55px', background: '#fff' }}
                                  />
                                ) : (
                                  <div className="rounded-2 me-3 d-flex align-items-center justify-content-center bg-white border" style={{ width: '55px', height: '55px' }}>
                                    <i className="bi bi-gem fs-4 text-muted"></i>
                                  </div>
                                )}
                                <div className="flex-grow-1">
                                  <div className="fw-bold text-dark mb-0" style={{ fontSize: '13px' }}>{item.product?.title || 'Jewellery Item'}</div>
                                  <div className="text-muted small" style={{ fontSize: '11px' }}>Qty: {item.qty} × ₹{Number(item.product?.sale_price || 0).toLocaleString()}</div>
                                </div>
                                <div className="fw-bold text-dark" style={{ fontSize: '14px' }}>
                                  ₹{(item.qty * (item.product?.sale_price || 0)).toLocaleString()}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center text-muted py-4 bg-light rounded-3">No specific item details found.</div>
                        )}
                      </div>
                    </div>

                    {/* Order Summary & Shipping */}
                    <div className="col-12 col-md-5">
                      {/* Shipping Address */}
                      <div className="card border-0 shadow-sm rounded-3 p-3 mb-3 bg-white">
                        <h6 className="fw-bold mb-2 text-dark" style={{ fontSize: '13px', color: '#53483F' }}>
                          <i className="bi bi-geo-alt-fill me-1 text-danger"></i> Shipping Address
                        </h6>
                        {selectedOrder.address ? (
                          <div className="small text-secondary">
                            <div className="fw-semibold text-dark mb-1"><i className="bi bi-person me-1"></i>{selectedOrder.address.contact_person || 'Customer'}</div>
                            <div className="mb-1"><i className="bi bi-house me-1"></i>{selectedOrder.address.address}, {selectedOrder.address.area}</div>
                            <div className="mb-1"><i className="bi bi-[#53483F] me-1"></i>Pincode: {selectedOrder.address.pincode}</div>
                            <div><i className="bi bi-telephone me-1"></i>Contact: {selectedOrder.address.contact_no}</div>
                          </div>
                        ) : (
                          <div className="small text-muted">No shipping address recorded</div>
                        )}
                      </div>

                      {/* Summary Box */}
                      <div className="card border-0 shadow-sm rounded-3 p-3 bg-white">
                        <h6 className="fw-bold mb-2" style={{ fontSize: '13px', color: '#53483F' }}>
                          <i className="bi bi-card-checklist me-1 text-primary"></i> Order Summary
                        </h6>
                        <div className="d-flex justify-content-between small py-1 border-bottom">
                          <span className="text-muted">Total Amount:</span>
                          <strong className="text-dark">₹{Number(selectedOrder.amount || 0).toLocaleString()}</strong>
                        </div>
                        <div className="d-flex justify-content-between small py-1 border-bottom">
                          <span className="text-muted">Payment Mode:</span>
                          <strong className="text-dark">{selectedOrder.mode || 'Online'}</strong>
                        </div>
                        <div className="d-flex justify-content-between small py-1 border-bottom">
                          <span className="text-muted">Order Date:</span>
                          <span className="text-dark">{selectedOrder.order_date ? new Date(selectedOrder.order_date).toLocaleDateString() : 'N/A'}</span>
                        </div>
                        <div className="d-flex justify-content-between small py-1 align-items-center mt-1">
                          <span className="text-muted">Status:</span>
                          <span className={`badge ${selectedOrder.status === 'Delivered' ? 'bg-success' : selectedOrder.status === 'Dispatched' ? 'bg-info text-dark' : 'bg-warning text-dark'}`}>
                            {selectedOrder.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer bg-white px-4 py-2 border-top">
                <button 
                  type="button" 
                  className="btn btn-secondary btn-sm px-4 rounded-pill" 
                  onClick={() => setShowOrderModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
