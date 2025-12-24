<template>
  <div class="dashboard-page">
    <div class="d-flex align-center justify-space-between mb-8">
      <div>
        <h1 class="text-h4 font-weight-bold text-premium mb-2">Dashboard</h1>
        <p class="text-body-1" style="color: rgba(255, 255, 255, 0.6);">Welcome back, {{ user?.name }}</p>
      </div>
    </div>

    <!-- Stats Cards -->
    <v-row class="mb-8">
      <v-col cols="12" sm="6" md="3">
        <v-card class="admin-card stat-card">
          <v-card-text>
            <div class="d-flex align-center justify-space-between">
              <div>
                <p class="text-caption mb-2" style="color: rgba(255, 255, 255, 0.6);">Total Products</p>
                <h2 class="text-h4 font-weight-bold">{{ stats.products }}</h2>
              </div>
              <v-icon size="48" color="primary">mdi-package-variant</v-icon>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="admin-card stat-card">
          <v-card-text>
            <div class="d-flex align-center justify-space-between">
              <div>
                <p class="text-caption mb-2" style="color: rgba(255, 255, 255, 0.6);">Total Talents</p>
                <h2 class="text-h4 font-weight-bold">{{ stats.talents }}</h2>
              </div>
              <v-icon size="48" color="primary">mdi-star</v-icon>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="admin-card stat-card">
          <v-card-text>
            <div class="d-flex align-center justify-space-between">
              <div>
                <p class="text-caption mb-2" style="color: rgba(255, 255, 255, 0.6);">Total Blogs</p>
                <h2 class="text-h4 font-weight-bold">{{ stats.blogs }}</h2>
              </div>
              <v-icon size="48" color="primary">mdi-newspaper</v-icon>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="admin-card stat-card">
          <v-card-text>
            <div class="d-flex align-center justify-space-between">
              <div>
                <p class="text-caption mb-2" style="color: rgba(255, 255, 255, 0.6);">Carousel Items</p>
                <h2 class="text-h4 font-weight-bold">{{ stats.carousel }}</h2>
              </div>
              <v-icon size="48" color="primary">mdi-image-multiple</v-icon>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Quick Actions -->
    <v-row>
      <v-col cols="12">
        <v-card class="admin-card">
          <v-card-title class="text-h6 font-weight-bold mb-4">Quick Actions</v-card-title>
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6" md="3">
                <v-btn
                  block
                  variant="flat"
                  color="primary"
                  prepend-icon="mdi-plus"
                  @click="$router.push('/admin/dashboard/products/new')"
                >
                  New Product
                </v-btn>
              </v-col>
              <v-col cols="12" sm="6" md="3">
                <v-btn
                  block
                  variant="flat"
                  color="primary"
                  prepend-icon="mdi-plus"
                  @click="$router.push('/admin/dashboard/talents/new')"
                >
                  New Talent
                </v-btn>
              </v-col>
              <v-col cols="12" sm="6" md="3">
                <v-btn
                  block
                  variant="flat"
                  color="primary"
                  prepend-icon="mdi-plus"
                  @click="$router.push('/admin/dashboard/blogs/new')"
                >
                  New Blog
                </v-btn>
              </v-col>
              <v-col cols="12" sm="6" md="3">
                <v-btn
                  block
                  variant="flat"
                  color="primary"
                  prepend-icon="mdi-cog"
                  @click="$router.push('/admin/dashboard/home-config')"
                >
                  Home Config
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { productService } from '@/services/productService'
import { talentService } from '@/services/talentService'
import { blogService } from '@/services/blogService'
import { homeConfigService } from '@/services/homeConfigService'

const authStore = useAuthStore()
const user = computed(() => authStore.user)

const stats = ref({
  products: 0,
  talents: 0,
  blogs: 0,
  carousel: 0
})

const loadStats = async () => {
  try {
    const [productsRes, talentsRes, blogsRes, homeConfigRes] = await Promise.all([
      productService.getAll(),
      talentService.getAll(),
      blogService.getAll(),
      homeConfigService.get()
    ])

    stats.value = {
      products: productsRes.data?.length || 0,
      talents: talentsRes.data?.length || 0,
      blogs: blogsRes.data?.length || 0,
      carousel: homeConfigRes.data?.carouselSlides?.length || 0
    }
  } catch (error) {
    console.error('Error loading stats:', error)
  }
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped>
</style>

