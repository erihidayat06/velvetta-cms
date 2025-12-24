import api from './api.js'

export const homeConfigService = {
  async get() {
    const response = await api.get('/home-config')
    return response.data
  },

  async update(formData) {
    // Don't set Content-Type header - let browser set it with boundary for FormData
    const response = await api.patch('/home-config', formData)
    return response.data
  }
}

