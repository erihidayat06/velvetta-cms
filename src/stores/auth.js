import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authService } from '@/services/authService.js'
import router from '@/router'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('admin_token') || null)
  const user = ref(JSON.parse(localStorage.getItem('admin_user') || 'null'))

  const isAuthenticated = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  function setAuth(authToken, userData) {
    token.value = authToken
    user.value = userData
    localStorage.setItem('admin_token', authToken)
    localStorage.setItem('admin_user', JSON.stringify(userData))
  }

  function clearAuth() {
    token.value = null
    user.value = null
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
  }

  async function login(email, password) {
    try {
      const response = await authService.login(email, password)
      if (response.success && response.data.user.role === 'admin') {
        setAuth(response.data.token, response.data.user)
        return { success: true }
      } else {
        return { success: false, message: 'Admin access required' }
      }
    } catch (error) {
      // Handle rate limiting (429) specifically
      if (error.response?.status === 429) {
        return {
          success: false,
          message: error.response?.data?.message || 'Too many login attempts. Please wait a moment and try again.'
        }
      }
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      }
    }
  }

  async function checkAuth() {
    if (!token.value) return false
    
    try {
      const response = await authService.getProfile()
      if (response.success && response.data.role === 'admin') {
        user.value = response.data
        localStorage.setItem('admin_user', JSON.stringify(response.data))
        return true
      } else {
        clearAuth()
        return false
      }
    } catch (error) {
      clearAuth()
      return false
    }
  }

  function logout() {
    clearAuth()
    authService.logout()
    router.push('/admin/login')
  }

  return {
    token,
    user,
    isAuthenticated,
    isAdmin,
    login,
    logout,
    checkAuth
  }
})

