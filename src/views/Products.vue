<template>
  <div class="products-page">
    <div class="d-flex align-center justify-space-between mb-8">
      <div>
        <h1 class="text-h4 font-weight-bold text-premium mb-2">Products</h1>
        <p class="text-body-1" style="color: rgba(255, 255, 255, 0.6);">Manage your product catalog</p>
      </div>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        @click="$router.push('/admin/dashboard/products/new')"
        class="btn-premium"
      >
        New Product
      </v-btn>
    </div>

    <v-card class="admin-card">
      <v-card-title class="d-flex align-center justify-space-between">
        <span>All Products</span>
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          label="Search"
          variant="outlined"
          density="compact"
          hide-details
          style="max-width: 300px;"
        ></v-text-field>
      </v-card-title>

      <v-data-table
        :headers="headers"
        :items="products"
        :search="search"
        :loading="loading"
        class="admin-table"
      >
        <template v-slot:[`item.image`]="{ item }">
          <v-avatar size="60" rounded class="product-image-avatar">
            <img
              v-if="item.image"
              :src="getImageUrl(item.image)"
              :alt="item.name"
              class="product-image"
              @error="handleImageError"
            />
            <v-icon v-else color="grey">mdi-image-off</v-icon>
          </v-avatar>
        </template>

        <template v-slot:[`item.price`]="{ item }">
          {{ formatIDR(item.price) }}
        </template>

        <template v-slot:[`item.actions`]="{ item }">
          <v-btn
            icon
            size="small"
            variant="text"
            @click="editProduct(item.id)"
          >
            <v-icon>mdi-pencil</v-icon>
          </v-btn>
          <v-btn
            icon
            size="small"
            variant="text"
            color="error"
            @click="confirmDelete(item)"
          >
            <v-icon>mdi-delete</v-icon>
          </v-btn>
        </template>
      </v-data-table>
    </v-card>

    <!-- Delete Dialog -->
    <v-dialog v-model="deleteDialog" max-width="400">
      <v-card class="admin-card">
        <v-card-title>Delete Product</v-card-title>
        <v-card-text>
          Are you sure you want to delete "{{ selectedProduct?.name }}"? This action cannot be undone.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" @click="deleteProduct" :loading="deleting">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { productService } from '@/services/productService'
import { useSnackbar } from '@/utils/snackbar'
import { formatIDR } from '@/utils/currency'

const router = useRouter()
const snackbar = useSnackbar()

const products = ref([])
const loading = ref(false)
const search = ref('')
const deleteDialog = ref(false)
const selectedProduct = ref(null)
const deleting = ref(false)

const headers = [
  { title: 'Image', key: 'image', sortable: false },
  { title: 'Name', key: 'name' },
  { title: 'Price', key: 'price' },
  { title: 'Description', key: 'description', sortable: false },
  { title: 'Actions', key: 'actions', sortable: false, align: 'end' }
]

const getImageUrl = (imagePath) => {
  if (!imagePath) return ''
  // If it's already a full URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }
  // Use relative path to go through Vite proxy (avoids CORS issues)
  // The proxy will forward /uploads to http://localhost:3000/uploads
  const path = imagePath.startsWith('/') ? imagePath : `/${imagePath}`
  return path
}

const handleImageError = (event) => {
  console.error('Image failed to load:', event.target.src)
  event.target.style.display = 'none'
}

const loadProducts = async () => {
  loading.value = true
  try {
    const response = await productService.getAll()
    products.value = response.data || []
  } catch (error) {
    snackbar.error('Failed to load products')
  } finally {
    loading.value = false
  }
}

const editProduct = (id) => {
  router.push(`/admin/dashboard/products/edit/${id}`)
}

const confirmDelete = (product) => {
  selectedProduct.value = product
  deleteDialog.value = true
}

const deleteProduct = async () => {
  if (!selectedProduct.value) return
  
  deleting.value = true
  try {
    await productService.delete(selectedProduct.value.id)
    snackbar.success('Product deleted successfully')
    deleteDialog.value = false
    loadProducts()
  } catch (error) {
    snackbar.error('Failed to delete product')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  loadProducts()
})
</script>

<style scoped>
.admin-table {
  background: transparent !important;
}

.product-image-avatar {
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: inherit;
}
</style>

