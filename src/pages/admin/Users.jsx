import React, { useEffect, useState } from 'react'
import axios from "axios"

import { API_BASE_URL } from '../../config'

function Users() {
    const [result, setResult] = useState([])
    const [selectedUser, setSelectedUser] = useState(null)
    const [showModal, setShowModal] = useState(false)
    const [updating, setUpdating] = useState(false)

    // View User Info Modal state
    const [viewUser, setViewUser] = useState(null)
    const [showViewModal, setShowViewModal] = useState(false)
    
    const fetchUsers = () => {
        axios.get(`${API_BASE_URL}/user`)
            .then((res) => {
                setResult(res.data)
            })
            .catch((err) => { console.log(err) })
    }

    useEffect(() => {
        fetchUsers()
    }, [])

    const openStatusModal = (user) => {
        setSelectedUser(user)
        setShowModal(true)
    }

    const openViewModal = (user) => {
        setViewUser(user)
        setShowViewModal(true)
    }

    const closeModal = () => {
        setShowModal(false)
        setSelectedUser(null)
    }

    const confirmToggleStatus = () => {
        if (!selectedUser) return;
        setUpdating(true)
        const id = selectedUser._id || selectedUser.id
        const isCurrentlySuspended = selectedUser.status === 'suspended'
        const newStatus = isCurrentlySuspended ? 'active' : 'suspended'

        axios.put(`${API_BASE_URL}/user/status/${id}`, { status: newStatus })
            .then(() => {
                setResult(result.map(u => (u._id || u.id) === id ? { ...u, status: newStatus } : u))
                setUpdating(false)
                closeModal()
            })
            .catch((err) => {
                console.error(err)
                setUpdating(false)
                alert('Failed to update user status!')
            })
    }

  return (
    <div>
      <main className="p-4 p-md-5">
        <div className="row justify-content-center">
          <div className="col-12 col-xl-11">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-bold mb-1" style={{ color: '#53483F' }}>Users Management</h2>
                <p className="text-muted small mb-0">Manage customer accounts and view profile details</p>
              </div>
            </div>

            {result.length > 0 ? (
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>First Name</th>
                        <th>Last Name</th>
                        <th>Email</th>
                        <th>Registration Date</th>
                        <th className="text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.map((user) => {
                        const isSuspended = user.status === 'suspended'
                        return (
                          <tr key={user._id || user.id}>
                            <td className="fw-semibold">{user.first_name}</td>
                            <td className="fw-semibold">{user.last_name}</td>
                            <td>{user.email}</td>
                            <td>{user.reg_date ? new Date(user.reg_date).toLocaleDateString() : 'N/A'}</td>
                            <td className="text-center">
                              <div className="d-flex align-items-center justify-content-center gap-2">
                                <button 
                                  className={`btn btn-sm ${isSuspended ? 'btn-outline-success' : 'btn-outline-warning'} rounded-pill px-3 shadow-sm`} 
                                  title={isSuspended ? "Activate User Account" : "Suspend User Account"}
                                  onClick={() => openStatusModal(user)}
                                >
                                  <i className={`bi ${isSuspended ? 'bi-check-circle-fill me-1' : 'bi-slash-circle-fill me-1'}`}></i>
                                  {isSuspended ? 'Activate' : 'Suspend'}
                                </button>
                                <button 
                                  className="btn btn-sm btn-light border text-dark rounded-circle shadow-sm d-inline-flex align-items-center justify-content-center" 
                                  style={{ width: '32px', height: '32px' }}
                                  title="View User Profile"
                                  onClick={() => openViewModal(user)}
                                >
                                  <i className="bi bi-eye text-primary"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="p-5 text-center text-muted bg-white rounded-4 shadow-sm my-4">
                <i className="bi bi-people display-4 d-block mb-2 text-secondary"></i>
                <p className="lead mb-0">No users found.</p>
              </div>
            )}
          </div>
        </div>
      </main> 

      {/* ── User Profile Pop-up Modal (Dashboard Style) ── */}
      {showViewModal && viewUser && (
        <div 
          className="modal fade show d-block" 
          tabIndex="-1" 
          style={{ background: 'rgba(0, 0, 0, 0.55)', backdropFilter: 'blur(3px)', zIndex: 1050 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
              <div className="modal-header text-white px-4 py-3" style={{ background: '#53483F' }}>
                <h5 className="modal-title fw-bold d-flex align-items-center mb-0">
                  <i className="bi bi-person-badge me-2 text-warning"></i>
                  User Details <span className="badge bg-warning text-dark ms-2 fs-6 font-monospace">#{viewUser._id?.slice(-6) || 'USER'}</span>
                </h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => setShowViewModal(false)}
                ></button>
              </div>

              <div className="modal-body p-4" style={{ background: '#FAF6F1' }}>
                <div className="row g-4">
                  {/* Personal Information */}
                  <div className="col-12 col-md-7">
                    <div className="card border-0 shadow-sm rounded-3 p-3 h-100 bg-white">
                      <h6 className="fw-bold mb-3 border-bottom pb-2" style={{ color: '#53483F' }}>
                        <i className="bi bi-person-vcard me-2 text-warning"></i>Personal Information
                      </h6>
                      <div className="row g-3">
                        <div className="col-6">
                          <label className="text-muted small d-block">First Name</label>
                          <span className="fw-bold text-dark">{viewUser.first_name || 'N/A'}</span>
                        </div>
                        <div className="col-6">
                          <label className="text-muted small d-block">Last Name</label>
                          <span className="fw-bold text-dark">{viewUser.last_name || 'N/A'}</span>
                        </div>
                        <div className="col-12 border-top pt-2">
                          <label className="text-muted small d-block"><i className="bi bi-envelope me-1 text-secondary"></i>Email Address</label>
                          <span className="fw-semibold text-dark">{viewUser.email || 'N/A'}</span>
                        </div>
                        <div className="col-6 border-top pt-2">
                          <label className="text-muted small d-block"><i className="bi bi-telephone me-1 text-secondary"></i>Phone Number</label>
                          <span className="fw-semibold text-dark">{viewUser.phone || 'N/A'}</span>
                        </div>
                        <div className="col-6 border-top pt-2">
                          <label className="text-muted small d-block"><i className="bi bi-gender-ambiguous me-1 text-secondary"></i>Gender</label>
                          <span className="fw-semibold text-dark">{viewUser.gender || 'Not Specified'}</span>
                        </div>
                        <div className="col-6 border-top pt-2">
                          <label className="text-muted small d-block"><i className="bi bi-calendar-event me-1 text-secondary"></i>Date of Birth</label>
                          <span className="fw-semibold text-dark">{viewUser.DOB ? new Date(viewUser.DOB).toLocaleDateString() : 'Not Specified'}</span>
                        </div>
                        <div className="col-6 border-top pt-2">
                          <label className="text-muted small d-block"><i className="bi bi-calendar-check me-1 text-secondary"></i>Joined Date</label>
                          <span className="fw-semibold text-dark">{viewUser.reg_date ? new Date(viewUser.reg_date).toLocaleDateString() : 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Location & Account Summary */}
                  <div className="col-12 col-md-5">
                    {/* Location Box */}
                    <div className="card border-0 shadow-sm rounded-3 p-3 mb-3 bg-white">
                      <h6 className="fw-bold mb-2 text-dark" style={{ fontSize: '13px', color: '#53483F' }}>
                        <i className="bi bi-geo-alt-fill me-1 text-danger"></i> Location / Area
                      </h6>
                      <div className="small text-secondary">
                        <div><i className="bi bi-house me-1"></i>{viewUser.area || 'No location details provided'}</div>
                      </div>
                    </div>

                    {/* Account Summary Box */}
                    <div className="card border-0 shadow-sm rounded-3 p-3 bg-white">
                      <h6 className="fw-bold mb-2" style={{ fontSize: '13px', color: '#53483F' }}>
                        <i className="bi bi-card-checklist me-1 text-primary"></i> Account Summary
                      </h6>
                      <div className="d-flex justify-content-between small py-1 border-bottom align-items-center">
                        <span className="text-muted">Account Status:</span>
                        <span className={`badge ${viewUser.status === 'suspended' ? 'bg-danger' : 'bg-success'}`}>
                          {viewUser.status === 'suspended' ? 'Suspended' : 'Active'}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between small py-1 border-bottom">
                        <span className="text-muted">User ID:</span>
                        <span className="text-dark font-monospace">{viewUser._id?.slice(-8) || 'N/A'}</span>
                      </div>
                      <div className="d-flex justify-content-between small py-1 align-items-center">
                        <span className="text-muted">Registration:</span>
                        <span className="text-dark">{viewUser.reg_date ? new Date(viewUser.reg_date).toLocaleDateString() : 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer bg-white px-4 py-2 border-top">
                <button 
                  type="button" 
                  className="btn btn-secondary btn-sm px-4 rounded-pill" 
                  onClick={() => setShowViewModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Suspend / Activate Confirmation Modal Popup ── */}
      {showModal && selectedUser && (
        <div 
          className="modal fade show d-block" 
          tabIndex="-1" 
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)', backdropFilter: 'blur(3px)', zIndex: 1050 }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div className={`modal-header ${selectedUser.status === 'suspended' ? 'bg-success' : 'bg-warning text-dark'} text-white py-3`}>
                <h5 className="modal-title fw-bold mb-0">
                  <i className={`bi ${selectedUser.status === 'suspended' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'} me-2`}></i>
                  {selectedUser.status === 'suspended' ? 'Activate User Account' : 'Suspend User Account'}
                </h5>
                <button 
                  type="button" 
                  className={`btn-close ${selectedUser.status === 'suspended' ? 'btn-close-white' : ''}`}
                  onClick={closeModal}
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body p-4 text-center">
                <div className="mb-3">
                  <span className={`${selectedUser.status === 'suspended' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'} p-3 rounded-circle d-inline-block`}>
                    <i className={`bi ${selectedUser.status === 'suspended' ? 'bi-person-check-fill' : 'bi-person-slash'} display-5`}></i>
                  </span>
                </div>
                <h5 className="fw-bold text-dark mb-2">
                  {selectedUser.first_name} {selectedUser.last_name}
                </h5>
                <p className="text-muted mb-1">{selectedUser.email}</p>
                <p className="small text-secondary mt-3 mb-0">
                  {selectedUser.status === 'suspended'
                    ? 'Are you sure you want to reactivate this user? They will be able to log in and place orders again.'
                    : 'Are you sure you want to suspend this user account? Their status will be updated to suspended.'}
                </p>
              </div>
              <div className="modal-footer bg-light px-4 py-3 border-top-0 d-flex justify-content-between">
                <button 
                  type="button" 
                  className="btn btn-secondary px-4 rounded-3" 
                  onClick={closeModal}
                  disabled={updating}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className={`btn ${selectedUser.status === 'suspended' ? 'btn-success' : 'btn-warning text-dark'} px-4 rounded-3 fw-semibold`} 
                  onClick={confirmToggleStatus}
                  disabled={updating}
                >
                  {updating ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      <i className={`bi ${selectedUser.status === 'suspended' ? 'bi-check-circle me-1' : 'bi-slash-circle me-1'}`}></i>
                      {selectedUser.status === 'suspended' ? 'Activate Account' : 'Suspend Account'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Users
