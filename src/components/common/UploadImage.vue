<template>
  <div class="upload-image-component">
    <!-- Drag and Drop Zone -->
    <div
      class="upload-zone"
      :class="{ 'drag-over': isDragOver, 'has-files': files.length > 0 }"
      @drop.prevent="handleDrop"
      @dragover.prevent="isDragOver = true"
      @dragleave.prevent="isDragOver = false"
      @click="triggerFileInput"
    >
      <input
        ref="fileInput"
        type="file"
        :accept="accept"
        :multiple="multiple"
        class="file-input-hidden"
        @change="handleFileSelect"
      />
      
      <div v-if="files.length === 0" class="upload-zone-content">
        <div class="upload-icon-wrapper">
          <v-icon size="64" color="primary">mdi-cloud-upload-outline</v-icon>
        </div>
        <p class="upload-text-primary">Drag and drop or browse</p>
        <p class="upload-text-secondary">{{ hint || 'Select image files to upload' }}</p>
      </div>
    </div>

    <!-- Existing Images -->
    <div v-if="showExisting && existingImages.length > 0" class="existing-images-section">
      <p class="section-label">Existing Images</p>
      <div class="file-list">
        <div
          v-for="(img, idx) in existingImages"
          :key="`existing-${idx}`"
          class="file-item file-item-existing"
        >
          <div class="file-thumbnail">
            <img
              :src="getImageUrl(img)"
              :alt="`Existing image ${idx + 1}`"
              @error="handleExistingImageError"
            />
          </div>
          <div class="file-info">
            <div class="file-name">Existing Image {{ idx + 1 }}</div>
            <div class="file-size">Saved</div>
          </div>
          <div class="file-actions">
            <v-btn
              icon
              size="small"
              variant="text"
              color="error"
              @click.stop="removeExistingImage(idx)"
              class="file-remove-btn"
            >
              <v-icon size="20">mdi-close</v-icon>
            </v-btn>
          </div>
        </div>
      </div>
    </div>

    <!-- File List -->
    <div v-if="files.length > 0" class="file-list" :class="{ 'has-existing': showExisting && existingImages.length > 0 }">
      <div
        v-for="(file, index) in files"
        :key="file.id || index"
        class="file-item"
        :class="{ 'file-error': file.error, 'file-complete': file.complete }"
      >
        <!-- Thumbnail -->
        <div class="file-thumbnail">
          <img
            v-if="file.preview"
            :src="file.preview"
            :alt="file.name"
            @error="handleImageError(file, index)"
          />
          <v-icon v-else size="32" color="grey">mdi-image</v-icon>
        </div>

        <!-- File Info -->
        <div class="file-info">
          <div class="file-name">{{ file.name }}</div>
          <div class="file-size">{{ formatFileSize(file.size) }}</div>
          
          <!-- Progress Bar -->
          <v-progress-linear
            v-if="file.uploading && !file.complete && !file.error"
            :model-value="file.progress || 0"
            color="primary"
            height="4"
            rounded
            class="file-progress"
          ></v-progress-linear>
          
          <!-- Error Message -->
          <div v-if="file.error" class="file-error-message">
            {{ file.error }}
          </div>
        </div>

        <!-- Actions -->
        <div class="file-actions">
          <!-- Checkmark when complete -->
          <v-icon
            v-if="file.complete && !file.error"
            color="success"
            size="24"
            class="file-status-icon"
          >
            mdi-check-circle
          </v-icon>
          
          <!-- Cancel/Delete Button -->
          <v-btn
            icon
            size="small"
            variant="text"
            color="error"
            @click.stop="removeFile(index)"
            class="file-remove-btn"
          >
            <v-icon size="20">mdi-close</v-icon>
          </v-btn>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'

const props = defineProps({
  modelValue: {
    type: [Array, Object, null],
    default: null
  },
  multiple: {
    type: Boolean,
    default: false
  },
  accept: {
    type: String,
    default: 'image/*'
  },
  hint: {
    type: String,
    default: ''
  },
  maxSize: {
    type: Number,
    default: 5 * 1024 * 1024 // 5MB default
  },
  maxFiles: {
    type: Number,
    default: 10
  },
  existingImages: {
    type: Array,
    default: () => []
  },
  showExisting: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:modelValue', 'upload-progress', 'file-added', 'file-removed', 'existing-removed'])

const fileInput = ref(null)
const isDragOver = ref(false)
const files = ref([])
const remainingExistingImages = ref([...props.existingImages])

// Watch existing images prop
watch(() => props.existingImages, (newVal) => {
  remainingExistingImages.value = [...(newVal || [])]
}, { immediate: true, deep: true })

// Watch for external changes to modelValue
watch(() => props.modelValue, (newVal) => {
  if (!newVal || (Array.isArray(newVal) && newVal.length === 0)) {
    files.value = []
  }
}, { immediate: true })

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event) => {
  const selectedFiles = Array.from(event.target.files || [])
  processFiles(selectedFiles)
  // Reset input
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const handleDrop = (event) => {
  isDragOver.value = false
  const droppedFiles = Array.from(event.dataTransfer.files || [])
  processFiles(droppedFiles)
}

const processFiles = (newFiles) => {
  const validFiles = []
  
  for (const file of newFiles) {
    // Check file count limit
    if (props.multiple && files.value.length >= props.maxFiles) {
      continue
    }
    
    // Check file size
    if (file.size > props.maxSize) {
      addFileWithError(file, `File exceeds ${formatFileSize(props.maxSize)} limit`)
      continue
    }
    
    // Check if it's an image
    if (!file.type.startsWith('image/')) {
      addFileWithError(file, 'Only image files are allowed')
      continue
    }
    
    validFiles.push(file)
  }
  
  // Process valid files
  validFiles.forEach(file => {
    const fileObj = {
      id: Date.now() + Math.random(),
      file: file,
      name: file.name,
      size: file.size,
      preview: null,
      uploading: false,
      progress: 0,
      complete: false,
      error: null
    }
    
    // Generate preview
    const reader = new FileReader()
    reader.onload = (e) => {
      fileObj.preview = e.target.result
    }
    reader.readAsDataURL(file)
    
    files.value.push(fileObj)
    emit('file-added', fileObj)
  })
  
  updateModelValue()
}

const addFileWithError = (file, errorMessage) => {
  const fileObj = {
    id: Date.now() + Math.random(),
    file: file,
    name: file.name,
    size: file.size,
    preview: null,
    uploading: false,
    progress: 0,
    complete: false,
    error: errorMessage
  }
  
  files.value.push(fileObj)
  updateModelValue()
}

const removeFile = (index) => {
  const removed = files.value.splice(index, 1)[0]
  emit('file-removed', removed)
  updateModelValue()
}

const updateModelValue = () => {
  if (props.multiple) {
    const fileList = files.value.map(f => f.file).filter(f => !f.error)
    emit('update:modelValue', fileList.length > 0 ? fileList : null)
  } else {
    const firstFile = files.value.find(f => !f.error)
    emit('update:modelValue', firstFile ? firstFile.file : null)
  }
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const handleImageError = (file, index) => {
  // Handle image preview error
  file.preview = null
}

const getImageUrl = (imagePath) => {
  if (!imagePath) return ''
  
  // Handle object with url/image_url property
  let path = imagePath
  if (typeof imagePath === 'object' && imagePath !== null) {
    path = imagePath.url || imagePath.image_url || imagePath.path || ''
  }
  
  // Convert to string if not already
  path = String(path)
  
  if (!path) return ''
  
  // If it's already a full URL, return as is
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }
  // Use relative path to go through Vite proxy (avoids CORS issues)
  const finalPath = path.startsWith('/') ? path : `/${path}`
  return finalPath
}

const handleExistingImageError = (event) => {
  console.error('Existing image failed to load:', event.target.src)
  event.target.style.display = 'none'
}

const removeExistingImage = (index) => {
  const removed = remainingExistingImages.value.splice(index, 1)[0]
  emit('existing-removed', { image: removed, index })
}

// Expose methods for parent components
defineExpose({
  clearFiles: () => {
    files.value = []
    updateModelValue()
  },
  getFiles: () => files.value.map(f => f.file).filter(f => !f.error),
  getRemainingExistingImages: () => [...remainingExistingImages.value],
  setUploadProgress: (fileIndex, progress) => {
    if (files.value[fileIndex]) {
      files.value[fileIndex].progress = progress
      files.value[fileIndex].uploading = progress < 100
      files.value[fileIndex].complete = progress === 100
    }
  },
  setFileError: (fileIndex, error) => {
    if (files.value[fileIndex]) {
      files.value[fileIndex].error = error
      files.value[fileIndex].uploading = false
    }
  }
})

onUnmounted(() => {
  // Cleanup previews
  files.value.forEach(file => {
    if (file.preview && file.preview.startsWith('data:')) {
      URL.revokeObjectURL(file.preview)
    }
  })
})
</script>

<style scoped>
.upload-image-component {
  width: 100%;
}

/* Upload Zone */
.upload-zone {
  border: 2px dashed rgba(139, 92, 246, 0.3);
  border-radius: 16px;
  background: rgba(139, 92, 246, 0.05);
  padding: 48px 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.upload-zone::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(167, 139, 250, 0.05) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.upload-zone:hover::before {
  opacity: 1;
}

.upload-zone:hover {
  border-color: rgba(139, 92, 246, 0.5);
  background: rgba(139, 92, 246, 0.08);
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(139, 92, 246, 0.15);
}

.upload-zone.drag-over {
  border-color: rgba(139, 92, 246, 0.8);
  background: rgba(139, 92, 246, 0.15);
  transform: scale(1.02);
  box-shadow: 0 12px 32px rgba(139, 92, 246, 0.25);
}

.upload-zone.has-files {
  padding: 24px;
  border-color: rgba(139, 92, 246, 0.2);
  background: rgba(139, 92, 246, 0.03);
}

.upload-zone-content {
  position: relative;
  z-index: 1;
}

.upload-icon-wrapper {
  margin-bottom: 16px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.upload-text-primary {
  font-size: 16px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 8px 0;
  letter-spacing: 0.3px;
}

.upload-text-secondary {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
}

.file-input-hidden {
  display: none;
}

/* File List */
.file-list {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: rgba(17, 24, 39, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.file-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: rgba(139, 92, 246, 0.5);
  transform: scaleY(0);
  transition: transform 0.3s ease;
}

.file-item:hover {
  background: rgba(17, 24, 39, 0.8);
  border-color: rgba(139, 92, 246, 0.3);
  transform: translateX(4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.file-item:hover::before {
  transform: scaleY(1);
}

.file-item.file-complete::before {
  background: rgba(16, 185, 129, 0.8);
  transform: scaleY(1);
}

.file-item.file-error {
  border-color: rgba(239, 68, 68, 0.3);
  background: rgba(239, 68, 68, 0.05);
}

.file-item.file-error::before {
  background: rgba(239, 68, 68, 0.8);
  transform: scaleY(1);
}

/* Thumbnail */
.file-thumbnail {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.file-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* File Info */
.file-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.file-name {
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-size {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
}

.file-progress {
  margin-top: 8px;
  border-radius: 2px;
}

.file-error-message {
  font-size: 12px;
  color: rgba(239, 68, 68, 0.9);
  margin-top: 4px;
}

/* File Actions */
.file-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.file-status-icon {
  animation: checkmark-appear 0.3s ease;
}

@keyframes checkmark-appear {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.file-remove-btn {
  opacity: 0.6;
  transition: opacity 0.2s ease;
}

.file-item:hover .file-remove-btn {
  opacity: 1;
}

/* Existing Images Section */
.existing-images-section {
  margin-bottom: 24px;
}

.section-label {
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.7);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 12px;
}

.file-list.has-existing {
  margin-top: 0;
}

.file-item-existing {
  border-color: rgba(139, 92, 246, 0.2);
  background: rgba(139, 92, 246, 0.03);
}

.file-item-existing::before {
  background: rgba(139, 92, 246, 0.6);
}
</style>

