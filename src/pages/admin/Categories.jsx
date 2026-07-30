import React, { useEffect, useState } from 'react'
import axios from "axios"
import CategoryForm from './CategoryForm'

import { API_BASE_URL, IMAGE_URL } from '../../config'

function Categories() {
const imageurl = IMAGE_URL
const[result,setResult]= useState([])
const[delresponse,setDelResponse]=useState("")
const[insresponse,setInsResponse]=useState(true)

useEffect(()=>{
axios.get(`${API_BASE_URL}/category`)
.then((res)=>{ console.log(res.data);
setResult(res.data)})
.catch((err)=>{console.log(err)})
},[delresponse,insresponse])

const handleDelete= (id)=>{
axios.delete(`${API_BASE_URL}/category/`+id)
.then((res)=>{setDelResponse(res.data);})
.catch((err)=>{console.log(err)})
}

return (
<main className="p-5">
<div className="row justify-content-start">
<div className="col-md-4">
<div className=' bg-light p-5'>
<CategoryForm setInsResponse={setInsResponse}/>
</div>
</div>
<div className="col-md-7">
  {result.length > 0 ? (
    <table className='table'>
      <thead>
          <tr>
              <th>Name</th>
              <th>Image</th>
              <th>Action</th>
          </tr>
      </thead>
      <tbody>
          {
              result.map((category)=>{ return (<tr key={category._id || category.id}>
              <td>{category.category}</td>
              <td><img src={imageurl+category.image} height={'70px'} width={'70px'} /></td>
              <td><a onClick={()=>handleDelete(category._id)}>
              <i className='bi bi-trash text-danger'></i></a></td>
          </tr>)
              })
          }
      </tbody>
    </table>
  ) : (
    <div className="p-4 text-center text-muted bg-white rounded my-3">
      <i className="bi bi-tags display-4 d-block mb-2 text-secondary"></i>
      <p className="lead mb-0">No categories available.</p>
    </div>
  )}
</div>
</div>
</main> 
)
}

export default Categories
