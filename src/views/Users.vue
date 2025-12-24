<template>
  <div class="users-page">
    <div class="d-flex align-center justify-space-between mb-8">
      <div>
        <h1 class="text-h4 font-weight-bold text-premium mb-2">Users</h1>
        <p class="text-body-1" style="color: rgba(255, 255, 255, 0.6);">Manage user accounts</p>
      </div>
    </div>

    <v-card class="admin-card">
      <v-card-title class="d-flex align-center justify-space-between">
        <span>All Users</span>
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
        :items="users"
        :search="search"
        :loading="loading"
        class="admin-table"
      >
        <template v-slot:item.role="{ item }">
          <v-chip :color="item.role === 'admin' ? 'primary' : 'default'" size="small">
            {{ item.role }}
          </v-chip>
        </template>

        <template v-slot:item.vvip="{ item }">
          <v-switch
            v-model="item.vvip"
            color="primary"
            hide-details
            @update:model-value="updateVvip(item)"
            :loading="updating[item.id]"
          ></v-switch>
        </template>

        <template v-slot:item.created_at="{ item }">
          {{ formatDate(item.created_at) }}
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { userService } from '@/services/userService'
import { useSnackbar } from '@/utils/snackbar'

const snackbar = useSnackbar()

const users = ref([])
const loading = ref(false)
const search = ref('')
const updating = ref({})

const headers = [
  { title: 'ID', key: 'id' },
  { title: 'Name', key: 'name' },
  { title: 'Email', key: 'email' },
  { title: 'Phone', key: 'phone' },
  { title: 'Role', key: 'role' },
  { title: 'VVIP', key: 'vvip', sortable: false },
  { title: 'Created', key: 'created_at' }
]

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString()
}

const loadUsers = async () => {
  loading.value = true
  try {
    const response = await userService.getAll()
    users.value = response.data || []
  } catch (error) {
    snackbar.error('Failed to load users')
  } finally {
    loading.value = false
  }
}

const updateVvip = async (user) => {
  updating.value[user.id] = true
  try {
    await userService.updateVvip(user.id, user.vvip)
    snackbar.success(`User VVIP status updated`)
  } catch (error) {
    snackbar.error('Failed to update user')
    user.vvip = !user.vvip // Revert on error
  } finally {
    updating.value[user.id] = false
  }
}

onMounted(() => {
  loadUsers()
})
</script>

