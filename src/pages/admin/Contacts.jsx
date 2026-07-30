import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_BASE_URL } from '../../config'

function Contacts() {
  const [result, setResult] = useState([])
  const [viewContact, setViewContact] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [replyStatus, setReplyStatus] = useState({ success: false, message: '' })

  useEffect(() => {
    axios.get(`${API_BASE_URL}/contact`)
      .then(res => setResult(res.data))
      .catch(err => console.log(err))
  }, [])

  const openModal = (contact) => {
    setViewContact(contact)
    setShowModal(true)
    setReplyText('')
    setReplyStatus({ success: false, message: '' })
  }

  const handleSendReply = (e) => {
    e.preventDefault()
    if (!replyText.trim()) return
    setIsSending(true)
    setReplyStatus({ success: false, message: '' })

    axios.post(`${API_BASE_URL}/contact/reply`, {
      email: viewContact.email,
      name: viewContact.name,
      replyMessage: replyText
    })
      .then((res) => {
        setIsSending(false)
        setReplyStatus({ success: true, message: res.data.message || 'Reply sent successfully!' })
        setReplyText('')
      })
      .catch((err) => {
        console.error(err)
        setIsSending(false)
        setReplyStatus({ success: false, message: 'Failed to send reply. Please try again.' })
      })
  }

  return (
    <div>
      <main className="p-4 p-md-5">
        <div className="row justify-content-center">
          <div className="col-12 col-xl-11">

            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-bold mb-1" style={{ color: '#53483F' }}>Feedback</h2>
                <p className="text-muted small mb-0">Customer enquiries and messages submitted via contact form</p>
              </div>
              <span className="badge rounded-pill px-3 py-2" style={{ background: '#53483F', color: '#fff', fontSize: '13px' }}>
                {result.length} Message{result.length !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Table */}
            {result.length > 0 ? (
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Message</th>
                        <th className="text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.map((contact, i) => (
                        <tr key={contact._id || contact.id}>
                          <td className="fw-semibold">{contact.name}</td>
                          <td className="text-muted">{contact.email}</td>
                          <td className="text-muted">{contact.phone_no || '—'}</td>
                          <td className="text-muted small" style={{ maxWidth: '250px' }}>
                            <span className="d-inline-block text-truncate" style={{ maxWidth: '220px' }}>
                              {contact.message || '—'}
                            </span>
                          </td>
                          <td className="text-center">
                            <button
                              className="btn btn-sm btn-light border text-dark rounded-circle shadow-sm d-inline-flex align-items-center justify-content-center"
                              style={{ width: '32px', height: '32px' }}
                              title="View Message"
                              onClick={() => openModal(contact)}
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
                <i className="bi bi-chat-left-text display-4 d-block mb-2 text-secondary"></i>
                <p className="lead mb-0">No feedback messages yet.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Message Detail Modal */}
      {showModal && viewContact && (
        <div
          className="modal d-flex align-items-center justify-content-center"
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1055 }}
          onClick={e => { if (e.target === e.currentTarget) setShowModal(false) }}
        >
          <div
            className="bg-white rounded-4 shadow-lg overflow-hidden"
            style={{ width: '100%', maxWidth: '480px' }}
          >
            {/* Modal Header */}
            <div className="d-flex justify-content-between align-items-center px-4 py-3" style={{ background: '#53483F' }}>
              <div className="text-white">
                <div className="fw-bold fs-6">Feedback Message</div>
                <div style={{ fontSize: '12px', opacity: 0.75 }}>{viewContact.name}</div>
              </div>
              <button className="btn btn-sm text-white border-0 opacity-75" onClick={() => setShowModal(false)}>
                <i className="bi bi-x-lg fs-5"></i>
              </button>
            </div>

            <div className="p-4">
              {/* Sender Info */}
              <div className="row g-3 mb-3">
                <div className="col-6">
                  <div className="text-muted" style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>Name</div>
                  <div className="fw-semibold small mt-1">{viewContact.name}</div>
                </div>
                <div className="col-6">
                  <div className="text-muted" style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>Phone</div>
                  <div className="fw-semibold small mt-1">{viewContact.phone_no || '—'}</div>
                </div>
                <div className="col-12">
                  <div className="text-muted" style={{ fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>Email</div>
                  <div className="fw-semibold small mt-1">{viewContact.email}</div>
                </div>
              </div>

              <hr className="my-3" />

              {/* Message */}
              <div>
                <div className="d-flex align-items-center gap-2 mb-2">
                  <i className="bi bi-chat-square-text" style={{ color: '#53483F' }}></i>
                  <span className="fw-bold" style={{ color: '#53483F', fontSize: '13px' }}>Message from User</span>
                </div>
                <div
                  className="p-3 rounded-3"
                  style={{ background: '#faf6f1', color: '#3a3027', lineHeight: '1.8', border: '1.5px solid #d8cfc6', fontSize: '14px', minHeight: '80px', whiteSpace: 'pre-wrap', wordBreak: 'break-word', overflowWrap: 'break-word' }}
                >
                  {viewContact.message || <span className="text-muted fst-italic">No message content.</span>}
                </div>
              </div>

              <hr className="my-3" />

              {/* Reply Section */}
              <form onSubmit={handleSendReply}>
                <div className="mb-2">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <i className="bi bi-reply-all" style={{ color: '#53483F' }}></i>
                    <span className="fw-bold" style={{ color: '#53483F', fontSize: '13px' }}>In-App Reply (Email)</span>
                  </div>
                  <textarea
                    className="form-control"
                    rows="3"
                    style={{
                      borderRadius: '10px',
                      border: '1.5px solid #e0d8d0',
                      background: '#faf6f1',
                      fontSize: '13px',
                      resize: 'none',
                      lineHeight: '1.6'
                    }}
                    placeholder="Type your response to email to user..."
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    required
                    disabled={isSending}
                  ></textarea>
                </div>

                {replyStatus.message && (
                  <div className={`alert py-2 px-3 small rounded-3 mb-2 ${replyStatus.success ? 'alert-success' : 'alert-danger'}`}>
                    <i className={`bi ${replyStatus.success ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'} me-2`}></i>
                    {replyStatus.message}
                  </div>
                )}

                <div className="d-flex justify-content-between align-items-center mt-3">
                  <a
                    href={`mailto:${viewContact.email}?body=${encodeURIComponent(replyText)}`}
                    className="text-decoration-none small text-muted hover-opacity-75"
                    style={{ fontSize: '12px' }}
                  >
                    <i className="bi bi-envelope-open me-1"></i> Open in Mail App
                  </a>
                  <button
                    type="submit"
                    className="btn btn-sm px-4 rounded-pill text-white fw-semibold"
                    style={{ background: '#53483F' }}
                    disabled={isSending || !replyText.trim()}
                  >
                    {isSending ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Sending...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send me-1"></i> Send Reply
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Contacts
