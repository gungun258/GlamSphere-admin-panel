import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from "react-router";

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import 'bootstrap-icons/font/bootstrap-icons.css'

import './assets/sidebar.css'
import './index.css'

import {AdminAuthProvider, useAdminAuth} from './context/AdminAuthContext.jsx'

import AuthLayout from './pages/site/AuthLayout.jsx';
import Login from './pages/site/Login.jsx';

import AdminLayout from './pages/admin/AdminLayout.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import Categories from './pages/admin/Categories.jsx';
import OrderDetail from './pages/admin/OrderDetail.jsx';
import Orders from './pages/admin/Orders.jsx';
import Types from './pages/admin/Types.jsx';
import Products from './pages/admin/Products.jsx';
import Users from './pages/admin/Users.jsx';
import ProductForm from './pages/admin/ProductForm.jsx';
import Contacts from './pages/admin/Contacts.jsx';

const AdminRoute = ({ element }) => {
  const { isAdmin } = useAdminAuth()
  if (isAdmin) {
    return element
  }
  return <Navigate to="/admin/login" />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AdminAuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/admin/dashboard" />} />

          {/* Standalone Auth Layout */}
          <Route element={<AuthLayout />}>
            <Route path="admin/login" element={<Login />} />
          </Route>

          {/* Admin Layout */}
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminRoute element={<Dashboard />} />} />
            <Route path="dashboard" element={<AdminRoute element={<Dashboard />} />} />
            <Route path="categories" element={<AdminRoute element={<Categories />} />} />
            <Route path="types" element={<AdminRoute element={<Types />} />} />
            <Route path="product" element={<AdminRoute element={<ProductForm />} />} />
            <Route path="products" element={<AdminRoute element={<Products />} />} />
            <Route path="orders" element={<AdminRoute element={<Orders />} />} />
            <Route path="users" element={<AdminRoute element={<Users />} />} />
            <Route path="contacts" element={<AdminRoute element={<Contacts />} />} />
            <Route path="orderdetail/:id" element={<AdminRoute element={<OrderDetail />} />} />
          </Route>
        </Routes>
      </AdminAuthProvider>
    </BrowserRouter>
  </StrictMode>
)
