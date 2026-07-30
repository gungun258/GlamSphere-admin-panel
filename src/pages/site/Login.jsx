import React, { useState } from 'react'
import axios from "axios"
import {Link, useNavigate} from 'react-router'
import { useAdminAuth } from "../../context/AdminAuthContext";

import { API_BASE_URL } from '../../config'

function Login() {
        const { isAdmin, setIsAdmin } = useAdminAuth()
        const [formData, setFormData] = useState({ name: '', email: '', password: '' })
        const [generalError, setGeneralError] = useState('')
        const [response, setResponse] = useState({ message: '', success: '' })
        const navigate = useNavigate()

        const validate = () => {
            setGeneralError('')
            setResponse({ message: '', success: '' })
            if (!formData.email.trim() || !formData.password) {
                setGeneralError('Please enter your email and password.')
                return false
            }
            return true
        }

        const handleSubmit = (e) => {
            e.preventDefault()
            if (validate()) {
                axios.post(`${API_BASE_URL}/admin/login`, {
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    password: formData.password
                })
                .then(res => {
                    if (res.data && res.data.success) {
                        setResponse({ message: 'Login successful! Redirecting...', success: true })
                        localStorage.setItem('adminid', res.data.admin.adminId)
                        localStorage.setItem('adminemail', res.data.admin.email)
                        localStorage.setItem('adminname', res.data.admin.name || formData.name.trim() || 'Admin')
                        setIsAdmin(true)
                        navigate('/admin/dashboard')
                    } else {
                        setGeneralError('Invalid email or password.')
                    }
                })
                .catch(err => {
                    console.error('Admin login error:', err)
                    setGeneralError('Invalid email or password.')
                })
            }
        }
  
  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-11 col-md-7 col-lg-5 bg-white p-4 p-md-5 rounded-4 shadow-sm border border-light">
          <div className="text-center mb-4">
            <div className="d-inline-flex align-items-center justify-content-center bg-dark text-warning rounded-circle mb-3" style={{ width: '60px', height: '60px' }}>
              <i className="bi bi-shield-lock-fill fs-3"></i>
            </div>
            <h4 className="fw-bold text-dark mb-1">Admin Portal</h4>
            <p className="text-muted small">Enter your credentials to access management console</p>
          </div>

          <form onSubmit={(e) => handleSubmit(e)} autoComplete="off">
            <div className="mb-3">
              <label htmlFor="name" className="form-label small fw-bold text-secondary">Full Name</label>
              <input 
                type="text" 
                id="name" 
                className="form-control form-control-lg fs-6 border-0 bg-light" 
                placeholder="Admin Name"
                autoComplete="off" 
                value={formData.name} 
                onChange={(e) => { setFormData({ ...formData, name: e.target.value }); setGeneralError('') }} 
              />
            </div>

            <div className="mb-3">
              <label htmlFor="email" className="form-label small fw-bold text-secondary">Admin Email</label>
              <input 
                type="text" 
                id="email" 
                className="form-control form-control-lg fs-6 border-0 bg-light" 
                placeholder="admin@glamsphere.com"
                autoComplete="off" 
                value={formData.email} 
                onChange={(e) => { setFormData({ ...formData, email: e.target.value }); setGeneralError('') }} 
              />
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label small fw-bold text-secondary">Password</label>
              <input 
                type="password" 
                id="password" 
                className="form-control form-control-lg fs-6 border-0 bg-light" 
                autoComplete="new-password" 
                placeholder="••••••••" 
                value={formData.password} 
                onChange={(e) => { setFormData({ ...formData, password: e.target.value }); setGeneralError('') }} 
              />
            </div>

            <button type="submit" className="btn btn-dark btn-lg w-100 fs-6 py-2 fw-semibold shadow-sm">
              Admin Login
            </button>

            {generalError && (
              <p className="text-danger text-center pt-3 mb-0 fw-semibold">
                {generalError}
              </p>
            )}

            {response.message && (
              <p className={response.success ? "text-success text-center pt-3 mb-0 fw-semibold" : "text-danger text-center pt-3 mb-0 fw-semibold"}>
                {response.message}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}

export default Login
