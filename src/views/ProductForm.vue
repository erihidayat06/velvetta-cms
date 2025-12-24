<template>
  <div class="product-form-page">
    <div class="d-flex align-center justify-space-between mb-8">
      <div>
        <h1 class="text-h4 font-weight-bold text-premium mb-2">
          {{ isEdit ? 'Edit Product' : 'New Product' }}
        </h1>
        <p class="text-body-1" style="color: rgba(255, 255, 255, 0.6);">
          {{ isEdit ? 'Update product information' : 'Create a new product' }}
        </p>
      </div>
      <v-btn variant="text" @click="$router.back()">Back</v-btn>
    </div>

    <v-card class="admin-card">
      <v-card-text>
        <v-form @submit.prevent="handleSubmit" ref="form">
          <v-row>
            <v-col cols="12" md="8">
              <v-text-field
                v-model="formData.name"
                label="Product Name"
                variant="outlined"
                :rules="[rules.required]"
                class="mb-4"
              ></v-text-field>

              <v-text-field
                v-model="formData.price"
                label="Price (IDR)"
                type="number"
                step="1"
                variant="outlined"
                :rules="[rules.required, rules.price]"
                class="mb-4"
                prepend-inner-icon="mdi-cash"
                hint="Enter price in Indonesian Rupiah"
              ></v-text-field>

              <v-textarea
                v-model="formData.description"
                label="Description"
                variant="outlined"
                rows="4"
                class="mb-4"
              ></v-textarea>
            </v-col>

            <v-col cols="12" md="4">
              <v-card class="admin-card mb-4">
                <v-card-title class="text-h6 mb-4">Product Image</v-card-title>
                <v-card-text>
                  <UploadImage
                    v-model="imageFile"
                    :multiple="false"
                    :existing-images="formData.image ? [formData.image] : []"
                    :show-existing="isEdit && !!formData.image"
                    hint="Max 5MB. JPEG, PNG, or WebP"
                    :max-size="5 * 1024 * 1024"
                    @existing-removed="handleExistingImageRemoved"
                  />
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>

          <v-divider class="my-6"></v-divider>

          <div class="d-flex justify-end ga-4">
            <v-btn variant="text" @click="$router.back()">Cancel</v-btn>
            <v-btn
              type="submit"
              color="primary"
              :loading="saving"
              class="btn-premium"
            >
              {{ isEdit ? 'Update' : 'Create' }} Product
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { productService } from '@/services/productService'
import { useSnackbar } from '@/utils/snackbar'
import UploadImage from '@/components/common/UploadImage.vue'

const route = useRoute()
const router = useRouter()
const snackbar = useSnackbar()

const isEdit = computed(() => !!route.params.id)
const form = ref(null)
const saving = ref(false)
const imageFile = ref(null)
const uploadImageRef = ref(null)

const formData = ref({
  name: '',
  price: '',
  description: '',
  image: null
})

const rules = {
  required: (v) => !!v || 'This field is required',
  price: (v) => parseFloat(v) > 0 || 'Price must be greater than 0'
}

const handleExistingImageRemoved = () => {
  formData.value.image = null
}

const loadProduct = async () => {
  if (!isEdit.value) return
  
  try {
    const response = await productService.getById(route.params.id)
    if (response.success) {
      formData.value = {
        name: response.data.name,
        price: response.data.price,
        description: response.data.description || '',
        image: response.data.image
      }
    }
  } catch (error) {
    snackbar.error('Failed to load product')
  }
}

const handleSubmit = async () => {
  const { valid } = await form.value.validate()
  if (!valid) return

  saving.value = true

  try {
    const formDataToSend = new FormData()
    formDataToSend.append('name', formData.value.name)
    
    // ✅ Convert price to number (backend expects number, not string)
    formDataToSend.append('price', parseFloat(formData.value.price))
    
    formDataToSend.append('description', formData.value.description || '')

    // Handle new image file
    if (imageFile.value && imageFile.value instanceof File) {
      formDataToSend.append('image', imageFile.value)
    }

    let response
    if (isEdit.value) {
      response = await productService.update(route.params.id, formDataToSend)
    } else {
      response = await productService.create(formDataToSend)
    }

    if (response.success) {
      snackbar.success(`Product ${isEdit.value ? 'updated' : 'created'} successfully`)
      router.push('/admin/dashboard/products')
    }
  } catch (error) {
    snackbar.error(error.response?.data?.message || 'Failed to save product')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadProduct()
})
</script>

