import React from 'react'
import { Link, useNavigate } from 'react-router'
import { useAdminAuth } from '../context/AdminAuthContext'

function Sidebar({ isCollapsed, sidebarRef, contentRef, toggleSidebar }) {
  const navigate = useNavigate()
  const { isAdmin, setIsAdmin } = useAdminAuth()
  const [showLogoutModal, setShowLogoutModal] = React.useState(false)

  const handleLogout = () => {
    setShowLogoutModal(false)
    localStorage.removeItem('adminid')
    localStorage.removeItem('adminemail')
    localStorage.removeItem('adminname')
    setIsAdmin(false)
    setTimeout(() => { navigate('/admin/login') }, 1000)
  }

  return (
    <>
      {/* Topbar Header (Right side of Sidebar) */}
      <div className={isCollapsed ? 'topbar bg-theme collapsed' : 'topbar bg-theme'}>
        <div className="d-flex align-items-center">
          <button className="btn btn-outline-light d-lg-none me-2" id="toggleSidebar" onClick={toggleSidebar}>
            <i className="bi bi-list"></i>
          </button>
        </div>
        <div className="d-flex align-items-center gap-3 pe-3">
          <div
            className="rounded-circle bg-warning text-dark fw-bold d-flex align-items-center justify-content-center shadow-sm"
            style={{ width: '38px', height: '38px', fontSize: '16px', flexShrink: 0 }}
          >
            {(localStorage.getItem('adminname') || localStorage.getItem('adminemail') || 'Admin').charAt(0).toUpperCase()}
          </div>
          <div className="d-flex flex-column justify-content-center text-start">
            <div className="fw-bold text-white small mb-1" style={{ letterSpacing: '0.3px', lineHeight: '1' }}>
              {localStorage.getItem('adminname') || 'Admin'}
            </div>
            {localStorage.getItem('adminemail') && (
              <div className="text-warning" style={{ fontSize: '11px', lineHeight: '1' }}>
                <i className="bi bi-envelope me-1 opacity-75"></i>
                {localStorage.getItem('adminemail')}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full-Height Left Sidebar */}
      <div
        ref={sidebarRef}
        id="sidebar"
        className={isCollapsed ? 'sidebar collapsed bg-light d-flex flex-column justify-content-between pb-3' : 'sidebar bg-light d-flex flex-column justify-content-between pb-3'}
        style={{ width: isCollapsed ? '60px' : '200px', transition: 'width 0.3s ease-in-out' }}
      >
        <div>
          <div className="d-flex align-items-center justify-content-center px-2" style={{ height: '60px', boxSizing: 'border-box' }}>
            <Link to="/admin/dashboard" className="text-dark text-decoration-none h4 mb-0 tag fw-bold">
              {isCollapsed ? 'G' : 'Glamsphere'}
            </Link>
          </div>

          <Link to="/admin/dashboard"><i className="bi bi-speedometer2"></i><span> Dashboard</span></Link>
          <Link to="users"><i className="bi bi-person"></i> <span>Users</span></Link>
          <Link to="products"><i className="bi bi-box-seam"></i> <span>Product Management</span></Link>
          <Link to="orders"><i className="bi bi-cart"></i> <span>Orders</span></Link>
          <Link to="contacts"><i className="bi bi-chat-left-text"></i> <span>Feedback</span></Link>
          <Link onClick={() => setShowLogoutModal(true)} style={{ cursor: 'pointer' }}>
            <i className="bi bi-box-arrow-right"></i> <span>Logout</span>
          </Link>
        </div>

        {/* Bottom Sidebar Collapse Toggle Button */}
        <div className="px-2 pt-2 border-top border-secondary border-opacity-25 mt-auto text-center">
          <button
            className="btn btn-outline-dark border-0 w-100 d-flex align-items-center justify-content-center py-2"
            onClick={toggleSidebar}
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            <i className={`bi ${isCollapsed ? 'bi-chevron-double-right' : 'bi-chevron-double-left'} fs-5`}></i>
            {!isCollapsed && <span className="ms-2 small fw-semibold">Collapse</span>}
          </button>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div
          className="modal d-flex align-items-center justify-content-center"
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1055 }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowLogoutModal(false) }}
        >
          <div
            className="bg-white rounded-4 shadow-lg overflow-hidden"
            style={{ width: '100%', maxWidth: '380px' }}
          >
            {/* Modal Header */}
            <div className="d-flex justify-content-between align-items-center px-4 py-3" style={{ background: '#53483F' }}>
              <div className="text-white fw-bold fs-6">Logout Confirmation</div>
              <button className="btn btn-sm text-white border-0 opacity-75" onClick={() => setShowLogoutModal(false)}>
                <i className="bi bi-x-lg fs-5"></i>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 text-center">
              <div
                className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3 bg-danger bg-opacity-10 text-danger"
                style={{ width: '56px', height: '56px' }}
              >
                <i className="bi bi-box-arrow-right fs-4"></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">Are you sure?</h5>
              <p className="text-muted small mb-4">You will be logged out of your admin dashboard session.</p>

              {/* Modal Buttons */}
              <div className="d-flex gap-2 justify-content-center">
                <button
                  type="button"
                  className="btn btn-sm btn-light border px-4 rounded-pill fw-semibold text-muted"
                  onClick={() => setShowLogoutModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-sm px-4 rounded-pill text-white fw-semibold"
                  style={{ background: '#53483F' }}
                  onClick={handleLogout}
                >
                  Log Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Sidebar