<template>
  <div class="blog-form-page">
    <div class="d-flex align-center justify-space-between mb-8">
      <div>
        <h1 class="text-h4 font-weight-bold text-premium mb-2">
          {{ isEdit ? 'Edit Blog' : 'New Blog' }}
        </h1>
        <p class="text-body-1" style="color: rgba(255, 255, 255, 0.6);">
          {{ isEdit ? 'Update blog post' : 'Create a new blog post' }}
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
                v-model="formData.title"
                label="Title"
                variant="outlined"
                :rules="[rules.required]"
                class="mb-4"
              ></v-text-field>

              <v-textarea
                v-model="formData.description"
                label="Short Description"
                variant="outlined"
                rows="3"
                :rules="[rules.required]"
                class="mb-4"
                hint="Brief description for preview (max 500 characters)"
                counter="500"
              ></v-textarea>

              <div class="mb-4">
                <label class="editor-label mb-2 d-block">Content</label>
                <WysiwygEditor
                  v-model="formData.content"
                  placeholder="Enter full blog content..."
                  :min-height="'400px'"
                  hint="Full blog content. HTML tags are supported and will be sanitized."
                  :error="contentError"
                />
              </div>
            </v-col>

            <v-col cols="12" md="4">
              <v-card class="admin-card mb-4">
                <v-card-title class="text-h6 mb-4">Thumbnail Image</v-card-title>
                <v-card-text>
                  <UploadImage
                    v-model="thumbnailFile"
                    :multiple="false"
                    :existing-images="formData.thumbnail ? [formData.thumbnail] : []"
                    :show-existing="isEdit && !!formData.thumbnail"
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
              {{ isEdit ? 'Update' : 'Create' }} Blog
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
import { blogService } from '@/services/blogService'
import { useSnackbar } from '@/utils/snackbar'
import UploadImage from '@/components/common/UploadImage.vue'
import WysiwygEditor from '@/components/common/WysiwygEditor.vue'

const route = useRoute()
const router = useRouter()
const snackbar = useSnackbar()

const isEdit = computed(() => !!route.params.id)
const form = ref(null)
const saving = ref(false)
const thumbnailFile = ref(null)

const formData = ref({
  title: '',
  description: '',
  content: '',
  thumbnail: null
})

const rules = {
  required: (v) => !!v || 'This field is required'
}

const contentError = computed(() => {
  if (!formData.value.content || formData.value.content.trim() === '') {
    return 'Content is required'
  }
  return ''
})

const handleExistingImageRemoved = () => {
  formData.value.thumbnail = null
}

const loadBlog = async () => {
  if (!isEdit.value) return
  
  try {
    const response = await blogService.getById(route.params.id)
    if (response.success) {
      formData.value = {
        title: response.data.title,
        description: response.data.description || '',
        content: response.data.content || '',
        thumbnail: response.data.thumbnail
      }
    }
  } catch (error) {
    snackbar.error('Failed to load blog')
  }
}

const handleSubmit = async () => {
  // Validate WYSIWYG content field separately since it's not a v-form field
  if (!formData.value.content || formData.value.content.trim() === '') {
    snackbar.error('Content is required')
    return
  }
  
  const { valid } = await form.value.validate()
  if (!valid) return

  saving.value = true

  try {
    const formDataToSend = new FormData()
    formDataToSend.append('title', formData.value.title)
    formDataToSend.append('description', formData.value.description)
    formDataToSend.append('content', formData.value.content)

    // Handle new thumbnail file
    if (thumbnailFile.value && thumbnailFile.value instanceof File) {
      formDataToSend.append('thumbnail', thumbnailFile.value)
    }

    let response
    if (isEdit.value) {
      response = await blogService.update(route.params.id, formDataToSend)
    } else {
      response = await blogService.create(formDataToSend)
    }

    if (response.success) {
      snackbar.success(`Blog ${isEdit.value ? 'updated' : 'created'} successfully`)
      router.push('/admin/dashboard/blogs')
    }
  } catch (error) {
    snackbar.error(error.response?.data?.message || 'Failed to save blog')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadBlog()
})
</script>

