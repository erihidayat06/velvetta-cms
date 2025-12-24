import api from './api.js'

export const productService = {
  async getAll() {
    const response = await api.get('/products')
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/products/${id}`)
    return response.data
  },

  async create(formData) {
    // Don't set Content-Type header - let browser set it with boundary for FormData
    const response = await api.post('/products', formData)
    return response.data
  },

  async update(id, formData) {
    // Don't set Content-Type header - let browser set it with boundary for FormData
    const response = await api.patch(`/products/${id}`, formData)
    return response.data
  },

  async delete(id) {
    const response = await api.delete(`/products/${id}`)
    return response.data
  }
}

