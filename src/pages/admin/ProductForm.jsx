import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import Editor from './Editor'
import { Link } from 'react-router'
import { API_BASE_URL } from '../../config'

const DEFAULT_CATEGORIES = ['Diamond', 'Gold', 'Silver', 'Platinum', 'Gemstone']
const DEFAULT_TYPES = ['Ring', 'Necklace', 'Earrings', 'Bracelet', 'Pendant', 'Bangle', 'Chain']

function ProductForm() {
  const [category, setCategory] = useState([])
  const [types, setTypes] = useState([])
  const [description, setDescription] = useState({})
  const [formData, setFormData] = useState({
    title: '', mrp: '', sale_price: '', type: '',
    category: '', genderType: '', image: '', stock: '0'
  })
  const [error, setError] = useState({})
  const [response, setResponse] = useState({ message: '', success: '' })
  const [imagePreview, setImagePreview] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef()

  const categoryList = category.length > 0 ? category.map(c => c.category) : DEFAULT_CATEGORIES
  const typeList = types.length > 0 ? types.map(t => t.type) : DEFAULT_TYPES

  const iserror = () => {
    let e = {}
    if (!formData.title) e.title = 'Product title is required'
    if (!formData.mrp) e.mrp = 'MRP is required'
    if (!formData.sale_price) e.sale_price = 'Sale price is required'
    if (!formData.type) e.type = 'Please select a type'
    if (!formData.category) e.category = 'Please select a category'
    if (!formData.genderType) e.genderType = 'Please select gender'
    if (!formData.stock) e.stock = 'Stock quantity is required'
    if (!formData.image) {
      e.image = 'Please select an image'
    } else {
      const ext = formData.image.name.split('.').pop().toLowerCase()
      if (!['jpg', 'png', 'jpeg'].includes(ext))
        e.image = 'Only jpg, png, jpeg images are allowed'
    }
    setError(e)
    return Object.keys(e).length > 0
  }

  const handleImageChange = (file) => {
    if (!file) return
    setFormData({ ...formData, image: file })
    setImagePreview(URL.createObjectURL(file))
    setError(prev => ({ ...prev, image: '' }))
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleImageChange(file)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!iserror()) {
      const data = new FormData()
      data.append('title', formData.title)
      data.append('mrp', formData.mrp)
      data.append('sale_price', formData.sale_price)
      data.append('type', formData.type)
      data.append('category', formData.category)
      data.append('image', formData.image)
      data.append('genderType', formData.genderType)
      data.append('stock', formData.stock)
      data.append('description', description)
      axios.post(`${API_BASE_URL}/product`, data)
        .then(res => {
          setResponse(res.data)
          if (res.data.success) {
            setFormData({ title: '', mrp: '', sale_price: '', type: '', category: '', genderType: '', image: '', stock: '0' })
            setImagePreview(null)
          }
        })
        .catch(err => console.error('Error: ' + err))
    }
  }

  useEffect(() => {
    axios.get(`${API_BASE_URL}/category`).then(res => setCategory(res.data)).catch(() => {})
    axios.get(`${API_BASE_URL}/type`).then(res => setTypes(res.data)).catch(() => {})
  }, [])

  const inputStyle = {
    borderRadius: '10px',
    border: '1.5px solid #e8e0d8',
    padding: '10px 14px',
    fontSize: '14px',
    background: '#faf6f1',
    transition: 'border-color 0.2s'
  }

  const labelStyle = {
    fontWeight: '600',
    fontSize: '13px',
    color: '#53483F',
    marginBottom: '6px',
    display: 'block'
  }

  return (
    <>
      <main className="p-4 p-md-5">
        <div className="row justify-content-center">
          <div className="col-12 col-xl-10">

            {/* Header */}
            <div className="d-flex align-items-center mb-4 gap-3">
              <Link
                to="/admin/products"
                className="btn btn-sm btn-outline-secondary rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: '34px', height: '34px' }}
                title="Back to Products"
              >
                <i className="bi bi-arrow-left"></i>
              </Link>
              <div>
                <h2 className="fw-bold mb-1" style={{ color: '#53483F' }}>Add New Product</h2>
                <p className="text-muted small mb-0">Fill in the details below to add a new jewellery product</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-4">

                {/* LEFT COLUMN — Image Upload */}
                <div className="col-12 col-md-4">
                  <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
                    <label style={labelStyle}>Product Image</label>

                    {/* Drag & Drop / Click Area */}
                    <div
                      onClick={() => fileInputRef.current.click()}
                      onDragOver={e => { e.preventDefault(); setIsDragging(true) }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      style={{
                        border: `2px dashed ${isDragging ? '#53483F' : '#c8bfb4'}`,
                        borderRadius: '14px',
                        background: isDragging ? '#f3ede6' : '#faf6f1',
                        cursor: 'pointer',
                        minHeight: '220px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s',
                        overflow: 'hidden',
                        position: 'relative'
                      }}
                    >
                      {imagePreview ? (
                        <>
                          <img
                            src={imagePreview}
                            alt="Preview"
                            style={{ width: '100%', height: '220px', objectFit: 'cover', borderRadius: '12px' }}
                          />
                          <div
                            style={{
                              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                              background: 'rgba(83,72,63,0.55)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              borderRadius: '12px', opacity: 0, transition: 'opacity 0.2s'
                            }}
                            className="img-overlay"
                          >
                            <span className="text-white small fw-semibold"><i className="bi bi-pencil me-1"></i>Change</span>
                          </div>
                        </>
                      ) : (
                        <div className="text-center px-3">
                          <div
                            className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                            style={{ width: '60px', height: '60px', background: '#ede8e3' }}
                          >
                            <i className="bi bi-image fs-3" style={{ color: '#53483F' }}></i>
                          </div>
                          <p className="fw-semibold mb-1" style={{ color: '#53483F', fontSize: '14px' }}>
                            Click or Drag & Drop
                          </p>
                          <p className="text-muted" style={{ fontSize: '12px' }}>
                            PNG, JPG, JPEG supported
                          </p>
                        </div>
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      style={{ display: 'none' }}
                      onChange={e => handleImageChange(e.target.files[0])}
                    />
                    {error.image && <span className="text-danger" style={{ fontSize: '12px' }}>{error.image}</span>}

                    {imagePreview && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger mt-2 w-100 rounded-3"
                        style={{ fontSize: '12px' }}
                        onClick={() => { setImagePreview(null); setFormData(prev => ({ ...prev, image: '' })) }}
                      >
                        <i className="bi bi-trash me-1"></i> Remove Image
                      </button>
                    )}
                  </div>
                </div>

                {/* RIGHT COLUMN — Product Details */}
                <div className="col-12 col-md-8">
                  <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">

                    {/* Title */}
                    <div className="mb-3">
                      <label style={labelStyle}>Product Title</label>
                      <input
                        type="text"
                        className="form-control"
                        style={inputStyle}
                        placeholder="e.g. Diamond Solitaire Ring"
                        value={formData.title}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                      />
                      {error.title && <span className="text-danger" style={{ fontSize: '12px' }}>{error.title}</span>}
                    </div>

                    {/* MRP & Sale Price */}
                    <div className="row g-3 mb-3">
                      <div className="col-6">
                        <label style={labelStyle}>MRP (₹)</label>
                        <input
                          type="number"
                          className="form-control"
                          style={inputStyle}
                          min="0"
                          placeholder="0"
                          value={formData.mrp}
                          onChange={e => setFormData({ ...formData, mrp: e.target.value })}
                        />
                        {error.mrp && <span className="text-danger" style={{ fontSize: '12px' }}>{error.mrp}</span>}
                      </div>
                      <div className="col-6">
                        <label style={labelStyle}>Sale Price (₹)</label>
                        <input
                          type="number"
                          className="form-control"
                          style={inputStyle}
                          min="0"
                          placeholder="0"
                          value={formData.sale_price}
                          onChange={e => setFormData({ ...formData, sale_price: e.target.value })}
                        />
                        {error.sale_price && <span className="text-danger" style={{ fontSize: '12px' }}>{error.sale_price}</span>}
                      </div>
                    </div>

                    {/* Type, Category, Gender */}
                    <div className="row g-3 mb-3">
                      <div className="col-4">
                        <label style={labelStyle}>Type</label>
                        <select
                          className="form-select"
                          style={inputStyle}
                          value={formData.type}
                          onChange={e => setFormData({ ...formData, type: e.target.value })}
                        >
                          <option value="" disabled>Select Type</option>
                          {typeList.map((t, i) => <option key={i} value={t}>{t}</option>)}
                        </select>
                        {error.type && <span className="text-danger" style={{ fontSize: '12px' }}>{error.type}</span>}
                      </div>
                      <div className="col-4">
                        <label style={labelStyle}>Category</label>
                        <select
                          className="form-select"
                          style={inputStyle}
                          value={formData.category}
                          onChange={e => setFormData({ ...formData, category: e.target.value })}
                        >
                          <option value="" disabled>Select Category</option>
                          {categoryList.map((c, i) => <option key={i} value={c}>{c}</option>)}
                        </select>
                        {error.category && <span className="text-danger" style={{ fontSize: '12px' }}>{error.category}</span>}
                      </div>
                      <div className="col-4">
                        <label style={labelStyle}>For</label>
                        <select
                          className="form-select"
                          style={inputStyle}
                          value={formData.genderType}
                          onChange={e => setFormData({ ...formData, genderType: e.target.value })}
                        >
                          <option value="" disabled>Select Gender</option>
                          <option value="Women">Women</option>
                          <option value="Men">Men</option>
                          <option value="Unisex">Unisex</option>
                        </select>
                        {error.genderType && <span className="text-danger" style={{ fontSize: '12px' }}>{error.genderType}</span>}
                      </div>
                    </div>

                    {/* Stock */}
                    <div className="mb-3">
                      <label style={labelStyle}>Stock Quantity</label>
                      <input
                        type="number"
                        className="form-control"
                        style={{ ...inputStyle, maxWidth: '160px' }}
                        min="0"
                        max="999"
                        value={formData.stock}
                        onChange={e => setFormData({ ...formData, stock: e.target.value })}
                      />
                      {error.stock && <span className="text-danger" style={{ fontSize: '12px' }}>{error.stock}</span>}
                    </div>

                    {/* Description */}
                    <div className="mb-4">
                      <label style={labelStyle}>Description</label>
                      <Editor setContent={setDescription} text="Write product description..." />
                      {error.description && <span className="text-danger" style={{ fontSize: '12px' }}>{error.description}</span>}
                    </div>

                    {/* Submit */}
                    <div className="d-flex align-items-center gap-3">
                      <button
                        type="submit"
                        className="btn px-5 fw-semibold rounded-pill"
                        style={{ background: '#53483F', color: '#fff', padding: '10px 0' }}
                      >
                        <i className="bi bi-check2-circle me-2"></i> Save Product
                      </button>
                      {response.message && (
                        <span className={`fw-semibold small ${response.success ? 'text-success' : 'text-danger'}`}>
                          {response.success ? <i className="bi bi-check-circle me-1"></i> : <i className="bi bi-x-circle me-1"></i>}
                          {response.message}
                        </span>
                      )}
                    </div>

                  </div>
                </div>

              </div>
            </form>

          </div>
        </div>
      </main>

      <style>{`
        .img-overlay { display: none !important; }
        div:hover > .img-overlay { display: flex !important; }
      `}</style>
    </>
  )
}

export default ProductForm
