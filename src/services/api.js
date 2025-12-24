import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor - Add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // If data is FormData, remove Content-Type header to let browser set it with boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response) {
      // 401 Unauthorized - Token expired or invalid
      // Don't redirect if it's a login request (login failures should be handled by the component)
      if (error.response.status === 401) {
        const isLoginRequest = error.config?.url?.includes('/users/login') || 
                               error.config?.url?.includes('/login')
        const isOnLoginPage = window.location.pathname === '/admin/login' || 
                              window.location.pathname.includes('/login')
        
        // Only clear auth and redirect if not a login request and not already on login page
        // Login requests should handle their own errors without redirecting
        if (!isLoginRequest && !isOnLoginPage) {
          localStorage.removeItem('admin_token')
          localStorage.removeItem('admin_user')
          // Use setTimeout to avoid interfering with error handling in components
          setTimeout(() => {
            window.location.href = '/admin/login'
          }, 100)
        }
      }
      
      // 403 Forbidden - Not admin
      if (error.response.status === 403) {
        console.error('Access forbidden: Admin role required')
      }
      
      // 429 Too Many Requests - Rate limited
      if (error.response.status === 429) {
        const retryAfter = error.response.headers['retry-after']
        const message = retryAfter 
          ? `Too many requests. Please try again after ${retryAfter} seconds.`
          : 'Too many requests. Please wait a moment and try again.'
        error.response.data = { ...error.response.data, message }
      }
    }
    
    return Promise.reject(error)
  }
)

export default api

