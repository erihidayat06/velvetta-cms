<template>
  <v-app>
    <v-navigation-drawer
      v-model="drawer"
      :temporary="$vuetify.display.mobile"
      class="admin-sidebar"
      width="280"
    >
      <div class="sidebar-header pa-6">
        <h2 class="text-h5 font-weight-bold text-premium">Velvetta CMS</h2>
        <p class="text-caption mt-1" style="color: rgba(255, 255, 255, 0.5);">Admin Dashboard</p>
      </div>

      <v-divider style="border-color: rgba(255, 255, 255, 0.1);"></v-divider>

      <v-list class="sidebar-menu" nav>
        <v-list-item
          v-for="item in menuItems"
          :key="item.title"
          :to="item.to"
          :prepend-icon="item.icon"
          :title="item.title"
          class="sidebar-item"
        ></v-list-item>
      </v-list>

      <template v-slot:append>
        <v-divider style="border-color: rgba(255, 255, 255, 0.1);"></v-divider>
        <v-list class="pa-2">
          <v-list-item
            prepend-icon="mdi-logout"
            title="Logout"
            @click="handleLogout"
            class="sidebar-item"
          ></v-list-item>
        </v-list>
      </template>
    </v-navigation-drawer>

    <v-app-bar
      elevation="0"
      class="admin-header"
      height="72"
    >
      <v-btn
        @click="drawer = !drawer"
        variant="text"
        class="mr-2"
        color="white"
        size="large"
      >
        <v-icon>mdi-menu</v-icon>
      </v-btn>

      <v-spacer></v-spacer>
    </v-app-bar>

    <v-main>
      <v-container fluid class="pa-6">
        <router-view />
      </v-container>
    </v-main>

    <!-- Global Snackbar -->
    <Snackbar />
  </v-app>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useDisplay } from 'vuetify'
import Snackbar from '@/components/Snackbar.vue'

const authStore = useAuthStore()
const { mobile } = useDisplay()

// Start with drawer open on desktop, closed on mobile
const drawer = ref(!mobile.value)

// Watch for mobile changes and adjust drawer state
watch(mobile, (isMobile) => {
  if (isMobile) {
    drawer.value = false
  } else {
    drawer.value = true
  }
})

const menuItems = [
  { title: 'Dashboard', icon: 'mdi-view-dashboard', to: '/admin/dashboard' },
  { title: 'Users', icon: 'mdi-account-group', to: '/admin/dashboard/users' },
  { title: 'Products', icon: 'mdi-package-variant', to: '/admin/dashboard/products' },
  { title: 'Talents', icon: 'mdi-star', to: '/admin/dashboard/talents' },
  { title: 'Blogs', icon: 'mdi-newspaper', to: '/admin/dashboard/blogs' },
  { title: 'Home Config', icon: 'mdi-cog', to: '/admin/dashboard/home-config' }
]

const handleLogout = () => {
  authStore.logout()
}
</script>

<style scoped>
.admin-sidebar {
  background: rgba(17, 24, 39, 0.95) !important;
  backdrop-filter: blur(20px);
}

.sidebar-header {
  background: rgba(139, 92, 246, 0.1);
  border-radius: 12px;
  margin: 16px;
}

.sidebar-menu :deep(.v-list-item) {
  margin: 4px 8px;
  border-radius: 12px;
  transition: all 0.2s ease;
}

.sidebar-menu :deep(.v-list-item--active) {
  background: rgba(139, 92, 246, 0.2) !important;
  color: #8B5CF6 !important;
}

.sidebar-menu :deep(.v-list-item:hover) {
  background: rgba(139, 92, 246, 0.1) !important;
}

.admin-header {
  background: rgba(17, 24, 39, 0.95) !important;
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
}

.admin-header :deep(.v-btn) {
  color: rgba(255, 255, 255, 0.87) !important;
}

.admin-header :deep(.v-btn:hover) {
  color: rgba(255, 255, 255, 1) !important;
  background-color: rgba(255, 255, 255, 0.08) !important;
}
</style>

