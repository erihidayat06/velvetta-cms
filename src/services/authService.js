import api from './api.js'

export const authService = {
  async login(email, password) {
    const response = await api.post('/users/login', { email, password })
    return response.data
  },

  async getProfile() {
    const response = await api.get('/users/profile')
    return response.data
  },

  logout() {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
  }
}

