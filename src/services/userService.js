import api from './api.js'

export const userService = {
  async getAll() {
    // Note: Backend needs a GET /users endpoint for admin to list all users
    // This is a placeholder - you may need to add this endpoint to the backend
    try {
      const response = await api.get('/users/all')
      return response.data
    } catch (error) {
      // Fallback: return empty array if endpoint doesn't exist
      return { success: true, data: [] }
    }
  },

  async updateVvip(userId, vvip) {
    const response = await api.patch(`/users/${userId}/vvip`, { vvip })
    return response.data
  }
}

