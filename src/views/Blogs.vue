<template>
  <div class="blogs-page">
    <div class="d-flex align-center justify-space-between mb-8">
      <div>
        <h1 class="text-h4 font-weight-bold text-premium mb-2">Blogs</h1>
        <p class="text-body-1" style="color: rgba(255, 255, 255, 0.6);">Manage your blog posts</p>
      </div>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        @click="$router.push('/admin/dashboard/blogs/new')"
        class="btn-premium"
      >
        New Blog
      </v-btn>
    </div>

    <v-card class="admin-card">
      <v-card-title class="d-flex align-center justify-space-between">
        <span>All Blogs</span>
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
        :items="blogs"
        :search="search"
        :loading="loading"
        class="admin-table"
      >
        <template v-slot:[`item.thumbnail`]="{ item }">
          <v-avatar size="60" rounded class="blog-image-avatar">
            <img
              v-if="item.thumbnail"
              :src="getImageUrl(item.thumbnail)"
              :alt="item.title"
              class="blog-image"
              @error="handleImageError"
            />
            <v-icon v-else color="grey">mdi-image-off</v-icon>
          </v-avatar>
        </template>

        <template v-slot:[`item.date`]="{ item }">
          {{ formatDate(item.date) }}
        </template>

        <template v-slot:[`item.actions`]="{ item }">
          <v-btn
            icon
            size="small"
            variant="text"
            @click="editBlog(item.id)"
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
        <v-card-title>Delete Blog</v-card-title>
        <v-card-text>
          Are you sure you want to delete "{{ selectedBlog?.title }}"? This action cannot be undone.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" @click="deleteBlog" :loading="deleting">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { blogService } from '@/services/blogService'
import { useSnackbar } from '@/utils/snackbar'

const router = useRouter()
const snackbar = useSnackbar()

const blogs = ref([])
const loading = ref(false)
const search = ref('')
const deleteDialog = ref(false)
const selectedBlog = ref(null)
const deleting = ref(false)

const headers = [
  { title: 'Thumbnail', key: 'thumbnail', sortable: false },
  { title: 'Title', key: 'title' },
  { title: 'Description', key: 'description', sortable: false },
  { title: 'Date', key: 'date' },
  { title: 'Actions', key: 'actions', sortable: false, align: 'end' }
]

const getImageUrl = (imagePath) => {
  if (!imagePath) return ''
  // If it's already a full URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }
  // Use relative path to go through Vite proxy (avoids CORS issues)
  const path = imagePath.startsWith('/') ? imagePath : `/${imagePath}`
  return path
}

const handleImageError = (event) => {
  console.error('Image failed to load:', event.target.src)
  event.target.style.display = 'none'
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString()
}

const loadBlogs = async () => {
  loading.value = true
  try {
    const response = await blogService.getAll()
    blogs.value = response.data || []
  } catch (error) {
    snackbar.error('Failed to load blogs')
  } finally {
    loading.value = false
  }
}

const editBlog = (id) => {
  router.push(`/admin/dashboard/blogs/edit/${id}`)
}

const confirmDelete = (blog) => {
  selectedBlog.value = blog
  deleteDialog.value = true
}

const deleteBlog = async () => {
  if (!selectedBlog.value) return
  
  deleting.value = true
  try {
    await blogService.delete(selectedBlog.value.id)
    snackbar.success('Blog deleted successfully')
    deleteDialog.value = false
    loadBlogs()
  } catch (error) {
    snackbar.error('Failed to delete blog')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  loadBlogs()
})
</script>

<style scoped>
.admin-table {
  background: transparent !important;
}

.blog-image-avatar {
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.blog-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: inherit;
}
</style>

