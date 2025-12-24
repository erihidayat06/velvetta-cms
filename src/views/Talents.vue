<template>
  <div class="talents-page">
    <div class="d-flex align-center justify-space-between mb-8">
      <div>
        <h1 class="text-h4 font-weight-bold text-premium mb-2">Talents</h1>
        <p class="text-body-1" style="color: rgba(255, 255, 255, 0.6);">Manage your talent profiles</p>
      </div>
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        @click="$router.push('/admin/dashboard/talents/new')"
        class="btn-premium"
      >
        New Talent
      </v-btn>
    </div>

    <v-card class="admin-card">
      <v-card-title class="d-flex align-center justify-space-between">
        <span>All Talents</span>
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
        :items="talents"
        :search="search"
        :loading="loading"
        class="admin-table"
      >
        <template v-slot:[`item.image`]="{ item }">
          <v-avatar size="60" rounded class="talent-image-avatar">
            <img
              v-if="item.image"
              :src="getImageUrl(item.image)"
              :alt="item.name"
              class="talent-image"
              @error="handleImageError"
            />
            <v-icon v-else color="grey">mdi-image-off</v-icon>
          </v-avatar>
        </template>

        <template v-slot:[`item.level`]="{ item }">
          <v-chip :color="getLevelColor(item.level)" size="small">
            {{ item.level }}
          </v-chip>
        </template>

        <template v-slot:[`item.actions`]="{ item }">
          <v-btn
            icon
            size="small"
            variant="text"
            @click="editTalent(item.id)"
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
        <v-card-title>Delete Talent</v-card-title>
        <v-card-text>
          Are you sure you want to delete "{{ selectedTalent?.name }}"? This action cannot be undone.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" @click="deleteTalent" :loading="deleting">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { talentService } from '@/services/talentService'
import { useSnackbar } from '@/utils/snackbar'

const router = useRouter()
const snackbar = useSnackbar()

const talents = ref([])
const loading = ref(false)
const search = ref('')
const deleteDialog = ref(false)
const selectedTalent = ref(null)
const deleting = ref(false)

const headers = [
  { title: 'Image', key: 'image', sortable: false },
  { title: 'Name', key: 'name' },
  { title: 'Level', key: 'level' },
  { title: 'Location', key: 'location' },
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

const getLevelColor = (level) => {
  const colors = {
    'Premium': 'primary',
    'Elite': 'info',
    'VIP': 'warning'
  }
  return colors[level] || 'primary'
}

const loadTalents = async () => {
  loading.value = true
  try {
    const response = await talentService.getAll()
    talents.value = response.data || []
  } catch (error) {
    snackbar.error('Failed to load talents')
  } finally {
    loading.value = false
  }
}

const editTalent = (id) => {
  router.push(`/admin/dashboard/talents/edit/${id}`)
}

const confirmDelete = (talent) => {
  selectedTalent.value = talent
  deleteDialog.value = true
}

const deleteTalent = async () => {
  if (!selectedTalent.value) return
  
  deleting.value = true
  try {
    await talentService.delete(selectedTalent.value.id)
    snackbar.success('Talent deleted successfully')
    deleteDialog.value = false
    loadTalents()
  } catch (error) {
    snackbar.error('Failed to delete talent')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  loadTalents()
})
</script>

<style scoped>
.admin-table {
  background: transparent !important;
}

.talent-image-avatar {
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.talent-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: inherit;
}
</style>

