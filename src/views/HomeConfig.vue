<template>
  <div class="home-config-page">
    <div class="d-flex align-center justify-space-between mb-8">
      <div>
        <h1 class="text-h4 font-weight-bold text-premium mb-2">Home Configuration</h1>
        <p class="text-body-1" style="color: rgba(255, 255, 255, 0.6);">Configure home page settings</p>
      </div>
    </div>

    <v-card class="admin-card mb-6">
      <v-card-title class="text-h6 mb-4">Featured Talents</v-card-title>
      <v-card-text>
        <p class="text-body-2 mb-4" style="color: rgba(255, 255, 255, 0.7);">
          Select exactly 4 talents to feature on the home page
        </p>
        <v-select
          v-model="selectedTalents"
          :items="talents"
          item-title="name"
          item-value="id"
          label="Select Featured Talents"
          variant="outlined"
          multiple
          chips
          :rules="[rules.exactlyFour]"
        >
          <template v-slot:selection="{ item, index }">
            <v-chip
              v-if="index < 4"
              :key="item.value"
              closable
              @click:close="removeTalent(item.value)"
            >
              {{ item.title }}
            </v-chip>
          </template>
        </v-select>
        <p class="text-caption mt-2" style="color: rgba(255, 255, 255, 0.5);">
          Selected: {{ selectedTalents.length }} / 4
        </p>
      </v-card-text>
    </v-card>

    <v-card class="admin-card mb-6">
      <v-card-title class="text-h6 mb-4">Carousel Images</v-card-title>
      <v-card-text>
        <v-tabs v-model="carouselTab" class="mb-4">
          <v-tab value="desktop">Desktop Images</v-tab>
          <v-tab value="mobile">Mobile Images</v-tab>
        </v-tabs>

        <v-window v-model="carouselTab">
          <v-window-item value="desktop">
            <UploadImage
              v-model="desktopImages"
              :multiple="true"
              :existing-images="existingDesktopImagesForUpload"
              :show-existing="existingDesktopImages.length > 0"
              hint="Max 10 images, 5MB each. Recommended: 1920x1080px"
              :max-size="5 * 1024 * 1024"
              :max-files="10"
              @existing-removed="handleDesktopImageRemoved"
            />
          </v-window-item>

          <v-window-item value="mobile">
            <UploadImage
              v-model="mobileImages"
              :multiple="true"
              :existing-images="existingMobileImagesForUpload"
              :show-existing="existingMobileImages.length > 0"
              hint="Max 10 images, 5MB each. Recommended: 768x1024px"
              :max-size="5 * 1024 * 1024"
              :max-files="10"
              @existing-removed="handleMobileImageRemoved"
            />
          </v-window-item>
        </v-window>
      </v-card-text>
    </v-card>

    <div class="d-flex justify-end">
      <v-btn
        color="primary"
        size="large"
        :loading="saving"
        @click="saveConfig"
        class="btn-premium"
      >
        Save Configuration
      </v-btn>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { homeConfigService } from '@/services/homeConfigService'
import { talentService } from '@/services/talentService'
import { useSnackbar } from '@/utils/snackbar'
import UploadImage from '@/components/common/UploadImage.vue'

const snackbar = useSnackbar()

const talents = ref([])
const selectedTalents = ref([])
const desktopImages = ref(null)
const mobileImages = ref(null)
const existingDesktopImages = ref([]) // Current remaining images
const existingMobileImages = ref([]) // Current remaining images
const originalDesktopImages = ref([]) // Original images when page loaded
const originalMobileImages = ref([]) // Original images when page loaded
const carouselTab = ref('desktop')
const saving = ref(false)

const rules = {
  exactlyFour: (v) => v.length === 4 || 'Exactly 4 talents must be selected'
}

// Format existing images for UploadImage component
const existingDesktopImagesForUpload = computed(() => {
  return existingDesktopImages.value.map(img => {
    const imageUrl = typeof img === 'string' ? img : (img.url || img.image_url || img.src || '')
    return {
      id: String(img.id || ''),
      url: String(imageUrl),
      image_url: String(imageUrl)
    }
  }).filter(img => img.url)
})

const existingMobileImagesForUpload = computed(() => {
  return existingMobileImages.value.map(img => {
    const imageUrl = typeof img === 'string' ? img : (img.url || img.image_url || img.src || '')
    return {
      id: String(img.id || ''),
      url: String(imageUrl),
      image_url: String(imageUrl)
    }
  }).filter(img => img.url)
})

const handleDesktopImageRemoved = ({ index }) => {
  if (index >= 0 && index < existingDesktopImages.value.length) {
    existingDesktopImages.value.splice(index, 1)
  }
}

const handleMobileImageRemoved = ({ index }) => {
  if (index >= 0 && index < existingMobileImages.value.length) {
    existingMobileImages.value.splice(index, 1)
  }
}

const loadData = async () => {
  try {
    const [talentsRes, configRes] = await Promise.all([
      talentService.getAll(),
      homeConfigService.get()
    ])

    talents.value = talentsRes.data || []
    
    if (configRes.success) {
      selectedTalents.value = configRes.data.featuredTalents?.map(t => t.id) || []
      
      // Load existing carousel images
      // The API returns carouselSlides array with src and mobileSrc
      const slides = configRes.data.carouselSlides || []
      
      // Extract desktop images
      const desktopImgs = slides.map(slide => slide.src).filter(Boolean)
      originalDesktopImages.value = [...desktopImgs]
      existingDesktopImages.value = [...desktopImgs]
      
      // Extract mobile images
      const mobileImgs = slides.map(slide => slide.mobileSrc).filter(Boolean)
      originalMobileImages.value = [...mobileImgs]
      existingMobileImages.value = [...mobileImgs]
      
      console.log('Loaded carousel images:', {
        desktop: existingDesktopImages.value,
        mobile: existingMobileImages.value
      })
    }
  } catch (error) {
    console.error('Error loading data:', error)
    snackbar.error('Failed to load data')
  }
}

const removeTalent = (talentId) => {
  selectedTalents.value = selectedTalents.value.filter(id => id !== talentId)
}

const saveConfig = async () => {
  if (selectedTalents.value.length !== 4) {
    snackbar.error('Please select exactly 4 featured talents')
    return
  }

  saving.value = true

  try {
    const formData = new FormData()
    
    // Send featuredTalentIds as JSON string
    formData.append('featuredTalentIds', JSON.stringify(selectedTalents.value))
    
    // Send remaining images (after removals) as JSON strings
    // These are the images that should be kept (existing minus removed)
    if (existingDesktopImages.value.length > 0) {
      formData.append('remainingDesktopImages', JSON.stringify(existingDesktopImages.value))
    } else {
      // If all images removed, send empty array
      formData.append('remainingDesktopImages', JSON.stringify([]))
    }
    
    if (existingMobileImages.value.length > 0) {
      formData.append('remainingMobileImages', JSON.stringify(existingMobileImages.value))
    } else {
      // If all images removed, send empty array
      formData.append('remainingMobileImages', JSON.stringify([]))
    }

    // Add new images (files to upload)
    if (desktopImages.value && Array.isArray(desktopImages.value) && desktopImages.value.length > 0) {
      desktopImages.value.forEach((file) => {
        if (file instanceof File) {
          formData.append('desktopImages', file)
        }
      })
    }

    if (mobileImages.value && Array.isArray(mobileImages.value) && mobileImages.value.length > 0) {
      mobileImages.value.forEach((file) => {
        if (file instanceof File) {
          formData.append('mobileImages', file)
        }
      })
    }

    console.log('Saving config:', {
      featuredTalents: selectedTalents.value,
      remainingDesktop: existingDesktopImages.value,
      remainingMobile: existingMobileImages.value,
      newDesktopFiles: desktopImages.value?.length || 0,
      newMobileFiles: mobileImages.value?.length || 0
    })

    const response = await homeConfigService.update(formData)

    if (response.success) {
      snackbar.success('Home configuration saved successfully')
      // Reload data to get updated images
      await loadData()
      desktopImages.value = null
      mobileImages.value = null
    }
  } catch (error) {
    console.error('Error saving config:', error)
    snackbar.error(error.response?.data?.message || 'Failed to save configuration')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>