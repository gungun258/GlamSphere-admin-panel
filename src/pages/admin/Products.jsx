import React, { useEffect, useState } from 'react'
import { Link } from 'react-router'
import axios from 'axios'
import { API_BASE_URL, IMAGE_URL } from '../../config'

function Products() {
  const [result, setResult] = useState([])
  const [loading, setLoading] = useState(true)
  const [delResponse, setDelResponse] = useState("")

  // Search and Filter state
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedType, setSelectedType] = useState("All")

  // Modal State for Viewing Product
  const [viewProduct, setViewProduct] = useState(null)
  const [showViewModal, setShowViewModal] = useState(false)

  // Modal State for Delete Confirmation
  const [deleteProduct, setDeleteProduct] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const fetchProducts = () => {
    setLoading(true)
    axios.get(`${API_BASE_URL}/product`)
      .then((res) => {
        setResult(res.data || [])
        setLoading(false)
      })
      .catch((err) => {
        console.error(err)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchProducts()
  }, [delResponse])

  // Extract unique categories and types for dropdown filters
  const categoriesList = ["All", ...new Set(result.map(p => p.category).filter(Boolean))]
  const typesList = ["All", ...new Set(result.map(p => p.type).filter(Boolean))]

  // Filter products based on search term, category, and type
  const filteredProducts = result.filter((product) => {
    const matchesSearch = product.title?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory
    const matchesType = selectedType === "All" || product.type === selectedType
    return matchesSearch && matchesCategory && matchesType
  })

  // Open & Close View Modal
  const openViewModal = (product) => {
    setViewProduct(product)
    setShowViewModal(true)
  }

  // Open & Close Delete Modal
  const openDeleteModal = (product) => {
    setDeleteProduct(product)
    setShowDeleteModal(true)
  }

  const confirmDelete = () => {
    if (!deleteProduct) return
    setDeleting(true)
    const id = deleteProduct._id || deleteProduct.id
    axios.delete(`${API_BASE_URL}/product/${id}`)
      .then((res) => {
        setDelResponse(res.data)
        setDeleting(false)
        setShowDeleteModal(false)
        setDeleteProduct(null)
      })
      .catch((err) => {
        console.error(err)
        setDeleting(false)
        alert("Failed to delete product!")
      })
  }

  // KPI calculations
  const totalProducts = result.length
  const inStockCount = result.filter(p => Number(p.stock) > 0).length
  const outOfStockCount = result.filter(p => Number(p.stock) === 0).length
  const categoriesCount = new Set(result.map(p => p.category).filter(Boolean)).size

  return (
    <div>
      <main className="p-4 p-md-5">
        <div className="row justify-content-center">
          <div className="col-12 col-xl-11">
            {/* Header Title & Add Button */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
              <div>
                <h2 className="fw-bold mb-1" style={{ color: '#53483F' }}>Product Management</h2>
                <p className="text-muted small mb-0">View, search, filter, and manage all jewellery products in store</p>
              </div>
              <div>
                <Link to="/admin/product" className="btn btn-sm btn-outline-dark rounded-pill px-3 shadow-sm">
                  <i className="bi bi-plus-lg me-1"></i> Add Product
                </Link>
              </div>
            </div>

            {/* KPI Summary Cards */}
            <div className="row g-3 mb-4">
              <div className="col-6 col-md-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                  <div className="d-flex align-items-center">
                    <div 
                      className="rounded-circle text-white d-flex align-items-center justify-content-center me-3 shadow-sm" 
                      style={{ width: '48px', height: '48px', background: '#53483F', flexShrink: 0 }}
                    >
                      <i className="bi bi-box-seam fs-5 text-white"></i>
                    </div>
                    <div>
                      <div className="text-muted small fw-semibold">Total Products</div>
                      <div className="h4 fw-bold mb-0" style={{ color: '#53483F' }}>{totalProducts}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                  <div className="d-flex align-items-center">
                    <div 
                      className="rounded-circle text-white d-flex align-items-center justify-content-center me-3 shadow-sm" 
                      style={{ width: '48px', height: '48px', background: '#198754', flexShrink: 0 }}
                    >
                      <i className="bi bi-check-circle-fill fs-5 text-white"></i>
                    </div>
                    <div>
                      <div className="text-muted small fw-semibold">In Stock</div>
                      <div className="h4 fw-bold text-success mb-0">{inStockCount}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                  <div className="d-flex align-items-center">
                    <div 
                      className="rounded-circle text-white d-flex align-items-center justify-content-center me-3 shadow-sm" 
                      style={{ width: '48px', height: '48px', background: '#dc3545', flexShrink: 0 }}
                    >
                      <i className="bi bi-exclamation-triangle-fill fs-5 text-white"></i>
                    </div>
                    <div>
                      <div className="text-muted small fw-semibold">Out of Stock</div>
                      <div className="h4 fw-bold text-danger mb-0">{outOfStockCount}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-6 col-md-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                  <div className="d-flex align-items-center">
                    <div 
                      className="rounded-circle text-white d-flex align-items-center justify-content-center me-3 shadow-sm" 
                      style={{ width: '48px', height: '48px', background: '#0d6efd', flexShrink: 0 }}
                    >
                      <i className="bi bi-tags-fill fs-5 text-white"></i>
                    </div>
                    <div>
                      <div className="text-muted small fw-semibold">Categories</div>
                      <div className="h4 fw-bold text-dark mb-0">{categoriesCount}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
              <div className="row g-3 align-items-center">
                {/* Search Input */}
                <div className="col-12 col-md-5">
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0">
                      <i className="bi bi-search text-muted"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-start-0 ps-0"
                      placeholder="Search product title..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                {/* Category Filter */}
                <div className="col-6 col-md-3">
                  <select
                    className="form-select bg-light"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="All">All Categories</option>
                    {categoriesList.filter(c => c !== 'All').map((cat, i) => (
                      <option key={i} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Type Filter */}
                <div className="col-6 col-md-3">
                  <select
                    className="form-select bg-light"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                  >
                    <option value="All">All Types</option>
                    {typesList.filter(t => t !== 'All').map((type, i) => (
                      <option key={i} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                {/* Clear Filter Button */}
                {(searchTerm || selectedCategory !== 'All' || selectedType !== 'All') && (
                  <div className="col-12 col-md-1 text-md-end">
                    <button
                      className="btn btn-outline-secondary btn-sm rounded-pill"
                      onClick={() => {
                        setSearchTerm("")
                        setSelectedCategory("All")
                        setSelectedType("All")
                      }}
                      title="Reset filters"
                    >
                      Reset
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Products Table */}
            {loading ? (
              <div className="text-center py-5 bg-white rounded-4 shadow-sm">
                <div className="spinner-border text-dark" role="status"></div>
                <p className="mt-2 text-muted small">Loading products...</p>
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Product Details</th>
                        <th>Category / Type</th>
                        <th>Price</th>
                        <th className="text-center">Stock</th>
                        <th className="text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((product) => {
                        const isOutOfStock = Number(product.stock) === 0
                        return (
                          <tr key={product._id || product.id}>
                            {/* Title & Image */}
                            <td>
                              <div className="d-flex align-items-center">
                                {product.image ? (
                                  <img
                                    src={`${IMAGE_URL}${product.image}`}
                                    alt={product.title}
                                    className="rounded-3 me-3 object-fit-cover border"
                                    style={{ width: '50px', height: '50px', backgroundColor: '#fff' }}
                                  />
                                ) : (
                                  <div
                                    className="rounded-3 me-3 d-flex align-items-center justify-content-center border bg-light text-muted"
                                    style={{ width: '50px', height: '50px' }}
                                  >
                                    <i className="bi bi-gem fs-4"></i>
                                  </div>
                                )}
                                <div>
                                  <div className="fw-bold text-dark mb-0" style={{ fontSize: '14px' }}>
                                    {product.title}
                                  </div>
                                  <span className="text-muted small" style={{ fontSize: '11px' }}>
                                    For: {product.genderType || 'Unisex'}
                                  </span>
                                </div>
                              </div>
                            </td>

                            {/* Category / Type */}
                            <td>
                              <div className="d-flex flex-wrap gap-1">
                                <span className="badge bg-warning-subtle text-dark border border-warning-subtle rounded-pill">
                                  {product.category || 'N/A'}
                                </span>
                                <span className="badge bg-secondary-subtle text-secondary border rounded-pill">
                                  {product.type || 'N/A'}
                                </span>
                              </div>
                            </td>

                            {/* Price */}
                            <td>
                              <div className="fw-bold text-dark">₹{Number(product.sale_price || 0).toLocaleString()}</div>
                              {product.mrp && Number(product.mrp) > Number(product.sale_price) && (
                                <div className="text-muted small text-decoration-line-through" style={{ fontSize: '11px' }}>
                                  ₹{Number(product.mrp).toLocaleString()}
                                </div>
                              )}
                            </td>

                            {/* Stock Badge */}
                            <td className="text-center">
                              <span className={`badge ${isOutOfStock ? 'bg-danger-subtle text-danger border border-danger-subtle' : 'bg-success-subtle text-success border border-success-subtle'} rounded-pill px-3 py-1.5`}>
                                {isOutOfStock ? 'Out of Stock' : `In Stock (${product.stock})`}
                              </span>
                            </td>

                            {/* Actions */}
                            <td className="text-center">
                              <div className="d-flex align-items-center justify-content-center gap-2">
                                {/* Delete Button */}
                                <button
                                  className="btn btn-sm btn-outline-danger rounded-circle shadow-sm d-inline-flex align-items-center justify-content-center"
                                  style={{ width: '32px', height: '32px' }}
                                  title="Delete Product"
                                  onClick={() => openDeleteModal(product)}
                                >
                                  <i className="bi bi-trash"></i>
                                </button>
                                {/* View Button */}
                                <button
                                  className="btn btn-sm btn-light border text-dark rounded-circle shadow-sm d-inline-flex align-items-center justify-content-center"
                                  style={{ width: '32px', height: '32px' }}
                                  title="View Details"
                                  onClick={() => openViewModal(product)}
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
                <i className="bi bi-box-seam display-4 d-block mb-2 text-secondary"></i>
                <p className="lead mb-1">No products found.</p>
                <p className="small text-muted mb-3">Try adjusting your search or category filters.</p>
                <Link to="/admin/product" className="btn btn-sm btn-warning text-dark rounded-pill px-3">
                  <i className="bi bi-plus-circle me-1"></i> Add Product
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ── Product View Pop-up Modal (Dashboard Style) ── */}
      {showViewModal && viewProduct && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ background: 'rgba(0, 0, 0, 0.55)', backdropFilter: 'blur(3px)', zIndex: 1050 }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
              <div className="modal-header text-white px-4 py-3" style={{ background: '#53483F' }}>
                <h5 className="modal-title fw-bold d-flex align-items-center mb-0">
                  <i className="bi bi-gem me-2 text-warning"></i>
                  Product Details <span className="badge bg-warning text-dark ms-2 fs-6 font-monospace">#{viewProduct._id?.slice(-6) || 'ITEM'}</span>
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowViewModal(false)}
                ></button>
              </div>

              <div className="modal-body p-4" style={{ background: '#FAF6F1' }}>
                <div className="row g-4">
                  {/* Left Column: Image & Quick Specs */}
                  <div className="col-12 col-md-5">
                    <div className="card border-0 shadow-sm rounded-3 p-3 bg-white text-center h-100">
                      {viewProduct.image ? (
                        <img
                          src={`${IMAGE_URL}${viewProduct.image}`}
                          alt={viewProduct.title}
                          className="img-fluid rounded-3 object-fit-cover mb-3 border"
                          style={{ maxHeight: '220px', width: '100%' }}
                        />
                      ) : (
                        <div
                          className="rounded-3 border bg-light d-flex align-items-center justify-content-center mb-3"
                          style={{ height: '200px' }}
                        >
                          <i className="bi bi-gem display-3 text-muted"></i>
                        </div>
                      )}
                      <h5 className="fw-bold text-dark mb-1">{viewProduct.title}</h5>
                      <div className="d-flex justify-content-center gap-2 mb-2">
                        <span className="badge bg-warning text-dark rounded-pill">{viewProduct.category}</span>
                        <span className="badge bg-secondary rounded-pill">{viewProduct.type}</span>
                      </div>
                      <div className="h4 fw-bold text-success mb-0">₹{Number(viewProduct.sale_price || 0).toLocaleString()}</div>
                      {viewProduct.mrp && Number(viewProduct.mrp) > Number(viewProduct.sale_price) && (
                        <div className="text-muted small text-decoration-line-through">
                          MRP: ₹{Number(viewProduct.mrp).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Full Details */}
                  <div className="col-12 col-md-7">
                    <div className="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                      <h6 className="fw-bold mb-3 border-bottom pb-2" style={{ color: '#53483F' }}>
                        <i className="bi bi-card-text me-2 text-warning"></i>Product Specifications
                      </h6>
                      <div className="row g-3">
                        <div className="col-6">
                          <label className="text-muted small d-block">Category</label>
                          <span className="fw-bold text-dark">{viewProduct.category || 'N/A'}</span>
                        </div>
                        <div className="col-6">
                          <label className="text-muted small d-block">Type</label>
                          <span className="fw-bold text-dark">{viewProduct.type || 'N/A'}</span>
                        </div>
                        <div className="col-6 border-top pt-2">
                          <label className="text-muted small d-block">Target Gender</label>
                          <span className="fw-semibold text-dark">{viewProduct.genderType || 'Unisex'}</span>
                        </div>
                        <div className="col-6 border-top pt-2">
                          <label className="text-muted small d-block">Stock Quantity</label>
                          <span className={`fw-bold ${Number(viewProduct.stock) > 0 ? 'text-success' : 'text-danger'}`}>
                            {Number(viewProduct.stock) > 0 ? `${viewProduct.stock} Available` : 'Out of Stock'}
                          </span>
                        </div>
                        <div className="col-12 border-top pt-2">
                          <label className="text-muted small d-block">Description</label>
                          <div
                            className="small text-secondary mt-1 bg-light p-2 rounded-2"
                            style={{ maxHeight: '120px', overflowY: 'auto' }}
                            dangerouslySetInnerHTML={{ __html: viewProduct.description || 'No description available.' }}
                          />
                        </div>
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

      {/* ── Delete Confirmation Pop-up Modal ── */}
      {showDeleteModal && deleteProduct && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)', backdropFilter: 'blur(3px)', zIndex: 1050 }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="modal-header bg-danger text-white py-3">
                <h5 className="modal-title fw-bold mb-0">
                  <i className="bi bi-trash-fill me-2"></i> Confirm Delete Product
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowDeleteModal(false)}
                ></button>
              </div>

              <div className="modal-body p-4 text-center">
                <div className="mb-3">
                  <span className="bg-danger-subtle text-danger p-3 rounded-circle d-inline-block">
                    <i className="bi bi-exclamation-triangle-fill display-5"></i>
                  </span>
                </div>
                <h5 className="fw-bold text-dark mb-2">{deleteProduct.title}</h5>
                <p className="text-muted small mb-0">
                  Are you sure you want to delete this product? This action cannot be undone.
                </p>
              </div>

              <div className="modal-footer bg-light px-4 py-3 border-top-0 d-flex justify-content-between">
                <button
                  type="button"
                  className="btn btn-secondary px-4 rounded-3"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger px-4 rounded-3 fw-semibold"
                  onClick={confirmDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-trash me-1"></i> Delete Product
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

export default Products
