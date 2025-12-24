import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    redirect: '/admin/login'
  },
  {
    path: '/admin',
    redirect: '/admin/login'
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('@/views/Login.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/admin/dashboard',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue')
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/Users.vue')
      },
      {
        path: 'products',
        name: 'Products',
        component: () => import('@/views/Products.vue')
      },
      {
        path: 'products/new',
        name: 'ProductNew',
        component: () => import('@/views/ProductForm.vue')
      },
      {
        path: 'products/edit/:id',
        name: 'ProductEdit',
        component: () => import('@/views/ProductForm.vue')
      },
      {
        path: 'talents',
        name: 'Talents',
        component: () => import('@/views/Talents.vue')
      },
      {
        path: 'talents/new',
        name: 'TalentNew',
        component: () => import('@/views/TalentForm.vue')
      },
      {
        path: 'talents/edit/:id',
        name: 'TalentEdit',
        component: () => import('@/views/TalentForm.vue')
      },
      {
        path: 'blogs',
        name: 'Blogs',
        component: () => import('@/views/Blogs.vue')
      },
      {
        path: 'blogs/new',
        name: 'BlogNew',
        component: () => import('@/views/BlogForm.vue')
      },
      {
        path: 'blogs/edit/:id',
        name: 'BlogEdit',
        component: () => import('@/views/BlogForm.vue')
      },
      {
        path: 'home-config',
        name: 'HomeConfig',
        component: () => import('@/views/HomeConfig.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guards
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  // Check if route requires authentication
  if (to.meta.requiresAuth) {
    if (!authStore.isAuthenticated) {
      // Try to check auth from stored token
      const isValid = await authStore.checkAuth()
      if (!isValid) {
        return next({ name: 'AdminLogin', query: { redirect: to.fullPath } })
      }
    }

    // Check if route requires admin role
    if (to.meta.requiresAdmin && !authStore.isAdmin) {
      return next({ name: 'AdminLogin' })
    }

    next()
  } else if (to.meta.requiresGuest) {
    // If already authenticated, redirect to dashboard
    if (authStore.isAuthenticated) {
      const isValid = await authStore.checkAuth()
      if (isValid) {
        return next({ name: 'Dashboard' })
      }
    }
    next()
  } else {
    next()
  }
})

export default router

