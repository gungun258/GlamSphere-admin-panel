import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_BASE_URL, IMAGE_URL } from '../../config'

function Orders() {
  const [result, setResult] = useState([])
  const [viewOrder, setViewOrder] = useState(null)
  const [orderItems, setOrderItems] = useState([])
  const [showViewModal, setShowViewModal] = useState(false)
  const [loadingItems, setLoadingItems] = useState(false)

  const fetchOrders = () => {
    axios.get(`${API_BASE_URL}/order`)
      .then(res => setResult(res.data))
      .catch(err => console.log(err))
  }

  useEffect(() => { fetchOrders() }, [])

  const handleStatusChange = (id, newStatus) => {
    axios.put(`${API_BASE_URL}/order/status/` + id, { status: newStatus })
      .then(() => fetchOrders())
      .catch(err => console.log(err))
  }

  const openViewModal = (order) => {
    setViewOrder(order)
    setShowViewModal(true)
    setLoadingItems(true)
    setOrderItems([])
    axios.get(`${API_BASE_URL}/cart/orderitems/` + order._id)
      .then(res => {
        setOrderItems(res.data.response || [])
        setLoadingItems(false)
      })
      .catch(() => setLoadingItems(false))
  }

  const getStatusBadge = (status) => {
    const map = {
      'ordered':     { bg: '#fff3cd', color: '#856404', label: 'Ordered' },
      'Processing':  { bg: '#cff4fc', color: '#0a5a6e', label: 'Processing' },
      'Dispatched':  { bg: '#d1ecf1', color: '#0c5460', label: 'Dispatched' },
      'Delivered':   { bg: '#d4edda', color: '#155724', label: 'Delivered' },
      'Cancelled':   { bg: '#f8d7da', color: '#721c24', label: 'Cancelled' },
    }
    const s = map[status] || { bg: '#e2e3e5', color: '#383d41', label: status }
    return (
      <span className="badge fw-semibold px-2 py-1" style={{ background: s.bg, color: s.color, fontSize: '12px', borderRadius: '6px' }}>
        {s.label}
      </span>
    )
  }

  return (
    <div>
      <main className="p-4 p-md-5">
        <div className="row justify-content-center">
          <div className="col-12 col-xl-11">

            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-bold mb-1" style={{ color: '#53483F' }}>Orders Management</h2>
                <p className="text-muted small mb-0">View and manage all customer orders and update their status</p>
              </div>
              <span className="badge rounded-pill px-3 py-2" style={{ background: '#53483F', color: '#fff', fontSize: '13px' }}>
                {result.length} Order{result.length !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Table */}
            {result.length > 0 ? (
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th className="ps-4">#</th>
                        <th>Amount</th>
                        <th>Charges</th>
                        <th>Order Date</th>
                        <th>Status</th>
                        <th>Update Status</th>
                        <th className="text-center pe-4">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.map((order, i) => (
                        <tr key={order._id}>
                          <td className="ps-4 text-muted small">{i + 1}</td>
                          <td className="fw-semibold">
                            <i className="bi bi-currency-rupee"></i>{order.amount}
                          </td>
                          <td className="text-muted">
                            <i className="bi bi-currency-rupee"></i>{order.charges}
                          </td>
                          <td className="text-muted small">
                            {order.order_date ? new Date(order.order_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                          </td>
                          <td>{getStatusBadge(order.status)}</td>
                          <td>
                            <select
                              style={{ fontSize: '12px', border: 'none', background: 'transparent', color: '#53483F', cursor: 'pointer', outline: 'none' }}
                              value={order.status}
                              onChange={e => handleStatusChange(order._id, e.target.value)}
                            >
                              <option value="ordered">Ordered</option>
                              <option value="Processing">Processing</option>
                              <option value="Dispatched">Dispatched</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="text-center pe-4">
                            <button
                              className="btn btn-sm btn-light border text-dark rounded-circle shadow-sm d-inline-flex align-items-center justify-content-center"
                              style={{ width: '32px', height: '32px' }}
                              title="View Order Details"
                              onClick={() => openViewModal(order)}
                            >
                              <i className="bi bi-eye text-primary"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="p-5 text-center text-muted bg-white rounded-4 shadow-sm my-4">
                <i className="bi bi-cart-x display-4 d-block mb-2 text-secondary"></i>
                <p className="lead mb-0">No orders found.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Order Detail Modal */}
      {showViewModal && viewOrder && (
        <div
          className="modal d-flex align-items-center justify-content-center"
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1055 }}
          onClick={e => { if (e.target === e.currentTarget) setShowViewModal(false) }}
        >
          <div
            className="bg-white rounded-4 shadow-lg overflow-hidden"
            style={{ width: '100%', maxWidth: '720px', maxHeight: '88vh', overflowY: 'auto' }}
          >
            {/* Modal Header */}
            <div className="d-flex justify-content-between align-items-center px-4 py-3" style={{ background: '#53483F' }}>
              <div className="text-white">
                <div className="fw-bold fs-6">Order Details</div>
                <div style={{ fontSize: '12px', opacity: 0.75 }}>#{viewOrder._id}</div>
              </div>
              <button className="btn btn-sm text-white border-0 opacity-75" onClick={() => setShowViewModal(false)}>
                <i className="bi bi-x-lg fs-5"></i>
              </button>
            </div>

            <div className="p-4">
              <div className="row g-4">

                {/* Order Items */}
                <div className="col-12 col-md-7">
                  <div className="fw-bold small mb-3" style={{ color: '#53483F' }}>
                    <i className="bi bi-bag me-2"></i>Items Ordered
                  </div>
                  {loadingItems ? (
                    <div className="text-center text-muted py-4">
                      <div className="spinner-border spinner-border-sm me-2"></div> Loading items...
                    </div>
                  ) : orderItems.length > 0 ? (
                    <div className="d-flex flex-column gap-2">
                      {orderItems.map((item, idx) => (
                        <div key={idx} className="d-flex align-items-center gap-3 p-2 rounded-3" style={{ background: '#faf6f1' }}>
                          <img
                            src={IMAGE_URL + item.product?.image}
                            alt={item.product?.title}
                            style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '10px', flexShrink: 0 }}
                            onError={e => { e.target.style.display = 'none' }}
                          />
                          <div className="flex-grow-1">
                            <div className="fw-semibold small">{item.product?.title}</div>
                            <div className="text-muted" style={{ fontSize: '12px' }}>Type: {item.product?.type}</div>
                          </div>
                          <div className="text-end">
                            <div className="fw-bold small">₹{item.qty * item.product?.sale_price}</div>
                            <div className="text-muted" style={{ fontSize: '11px' }}>Qty: {item.qty} × ₹{item.product?.sale_price}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-muted small text-center py-3">No items found.</div>
                  )}
                </div>

                {/* Order Summary + Address */}
                <div className="col-12 col-md-5">
                  {/* Order Summary */}
                  <div className="rounded-3 p-3 mb-3" style={{ background: '#faf6f1' }}>
                    <div className="fw-bold small mb-3" style={{ color: '#53483F' }}>
                      <i className="bi bi-receipt me-2"></i>Order Summary
                    </div>
                    <div className="d-flex justify-content-between small mb-2">
                      <span className="text-muted">Amount</span>
                      <span className="fw-semibold">₹{viewOrder.amount}</span>
                    </div>
                    <div className="d-flex justify-content-between small mb-2">
                      <span className="text-muted">Charges</span>
                      <span className="fw-semibold">₹{viewOrder.charges}</span>
                    </div>
                    <div className="d-flex justify-content-between small mb-2">
                      <span className="text-muted">Date</span>
                      <span className="fw-semibold">
                        {viewOrder.order_date ? new Date(viewOrder.order_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                      </span>
                    </div>
                    <hr className="my-2" />
                    <div className="d-flex justify-content-between small">
                      <span className="text-muted">Status</span>
                      <span>{getStatusBadge(viewOrder.status)}</span>
                    </div>
                  </div>

                  {/* Shipping Address */}
                  {viewOrder.address && (
                    <div className="rounded-3 p-3" style={{ background: '#faf6f1' }}>
                      <div className="fw-bold small mb-3" style={{ color: '#53483F' }}>
                        <i className="bi bi-geo-alt me-2"></i>Shipping Address
                      </div>
                      <div className="small text-muted lh-lg">
                        {viewOrder.address.contact_person && (
                          <div><i className="bi bi-person me-2"></i>{viewOrder.address.contact_person}</div>
                        )}
                        {viewOrder.address.contact_no && (
                          <div><i className="bi bi-telephone me-2"></i>{viewOrder.address.contact_no}</div>
                        )}
                        {viewOrder.address.address && (
                          <div><i className="bi bi-house me-2"></i>{viewOrder.address.address}</div>
                        )}
                        {viewOrder.address.area && (
                          <div><i className="bi bi-map me-2"></i>{viewOrder.address.area}</div>
                        )}
                        {viewOrder.address.pincode && (
                          <div><i className="bi bi-mailbox me-2"></i>Pincode: {viewOrder.address.pincode}</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Orders
