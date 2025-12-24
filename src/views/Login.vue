<template>
  <div class="login-page">
    <v-container class="fill-height" fluid>
      <v-row align="center" justify="center">
        <v-col cols="12" sm="8" md="6" lg="4">
          <v-card class="login-card admin-card">
            <v-card-title class="text-center pa-8">
              <div class="w-100">
                <h1 class="text-h4 font-weight-bold mb-2 text-premium">Velvetta CMS</h1>
                <p class="text-body-1" style="color: rgba(255, 255, 255, 0.6);">Admin Dashboard</p>
              </div>
            </v-card-title>

            <v-card-text class="pa-8">
              <v-form @submit.prevent="handleLogin" ref="form">
                <v-text-field
                  v-model="email"
                  label="Email"
                  type="email"
                  variant="outlined"
                  density="comfortable"
                  class="mb-4"
                  :rules="[rules.required, rules.email]"
                  required
                ></v-text-field>

                <v-text-field
                  v-model="password"
                  label="Password"
                  type="password"
                  variant="outlined"
                  density="comfortable"
                  class="mb-6"
                  :rules="[rules.required]"
                  required
                ></v-text-field>

                <v-alert
                  v-if="error"
                  type="error"
                  variant="tonal"
                  class="mb-4"
                  closable
                  @click:close="error = ''"
                >
                  {{ error }}
                </v-alert>

                <v-btn
                  type="submit"
                  block
                  size="large"
                  class="btn-premium"
                  :loading="loading"
                >
                  Login
                </v-btn>
              </v-form>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const form = ref(null)

const rules = {
  required: (v) => !!v || 'This field is required',
  email: (v) => /.+@.+\..+/.test(v) || 'Email must be valid'
}

const handleLogin = async (event) => {
  // Explicitly prevent form submission
  if (event) {
    event.preventDefault()
    event.stopPropagation()
  }

  const { valid } = await form.value.validate()
  if (!valid) return

  // Prevent double submission
  if (loading.value) return

  loading.value = true
  error.value = ''

  try {
    const result = await authStore.login(email.value, password.value)

    if (result.success) {
      const redirect = route.query.redirect || '/admin/dashboard'
      router.push(redirect)
    } else {
      error.value = result.message || 'Login failed'
      console.log(result)
    }
  } catch (err) {
    console.log(err)
    error.value = 'An unexpected error occurred. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0D0D0D 0%, #111827 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-card {
  max-width: 480px;
  margin: 0 auto;
}
</style>

