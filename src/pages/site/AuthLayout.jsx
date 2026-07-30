import React from 'react'
import { Outlet, Link } from 'react-router'

function AuthLayout() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#FAF6F1' }} className="d-flex flex-column justify-content-between">


      {/* Auth Content */}
      <main className="my-auto py-4">
        <Outlet />
      </main>

      {/* Minimal Footer */}
      <footer className="py-3 text-center text-muted small bg-white border-top">
        &copy; {new Date().getFullYear()} GlamSphere. All Rights Reserved.
      </footer>
    </div>
  )
}

export default AuthLayout
