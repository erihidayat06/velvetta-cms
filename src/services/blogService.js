import api from './api.js'

export const blogService = {
  async getAll(limit = null) {
    const params = limit ? { limit } : {}
    const response = await api.get('/blogs', { params })
    return response.data
  },

  async getById(id) {
    const response = await api.get(`/blogs/${id}`)
    return response.data
  },

  async create(formData) {
    const response = await api.post('/blogs', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },

  async update(id, formData) {
    const response = await api.patch(`/blogs/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },

  async delete(id) {
    const response = await api.delete(`/blogs/${id}`)
    return response.data
  }
}

