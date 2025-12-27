<template>
  <div class="talent-form-page">
    <div class="d-flex align-center justify-space-between mb-8">
      <div>
        <h1 class="text-h4 font-weight-bold text-premium mb-2">
          {{ isEdit ? "Edit Talent" : "New Talent" }}
        </h1>
        <p class="text-body-1" style="color: rgba(255, 255, 255, 0.6)">
          {{
            isEdit ? "Update talent information" : "Create a new talent profile"
          }}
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
                label="Talent Name"
                variant="outlined"
                :rules="[rules.required]"
                class="mb-4"></v-text-field>

              <v-select
                v-model="formData.level"
                :items="['Premium', 'Elite', 'VIP']"
                label="Level"
                variant="outlined"
                :rules="[rules.required]"
                class="mb-4"></v-select>

              <div class="mb-4">
                <label class="editor-label mb-2 d-block">Description</label>
                <WysiwygEditor
                  v-model="formData.description"
                  placeholder="Enter talent description..."
                  :min-height="'240px'"
                  :error="descriptionError" />
              </div>

              <v-row>
                <v-col cols="6">
                  <v-text-field
                    v-model="formData.age"
                    label="Age"
                    variant="outlined"
                    class="mb-4"></v-text-field>
                </v-col>
                <v-col cols="6">
                  <v-text-field
                    v-model="formData.location"
                    label="Location"
                    variant="outlined"
                    class="mb-4"></v-text-field>
                </v-col>
              </v-row>

              <v-text-field
                v-model="languagesInput"
                label="Languages (comma-separated)"
                variant="outlined"
                class="mb-4"
                hint="e.g., English, Spanish, French"></v-text-field>

              <v-text-field
                v-model="specialtiesInput"
                label="Specialties (comma-separated)"
                variant="outlined"
                class="mb-4"
                hint="e.g., Professional Service, Discrete"></v-text-field>
            </v-col>

            <v-col cols="12" md="4">
              <v-card class="admin-card mb-4">
                <v-card-title class="text-h6 mb-4">Talent Images</v-card-title>
                <v-card-text>
                  <UploadImage
                    v-model="imageFiles"
                    :multiple="true"
                    :existing-images="existingImagesForUpload"
                    :show-existing="isEdit && existingImages.length > 0"
                    hint="Max 30 images, 5MB each. JPEG, PNG, or WebP"
                    :max-size="5 * 1024 * 1024"
                    :max-files="30"
                    @existing-removed="handleExistingImageRemoved" />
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
              class="btn-premium">
              {{ isEdit ? "Update" : "Create" }} Talent
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { talentService } from "@/services/talentService";
import { useSnackbar } from "@/utils/snackbar";
import UploadImage from "@/components/common/UploadImage.vue";
import WysiwygEditor from "@/components/common/WysiwygEditor.vue";

const route = useRoute();
const router = useRouter();
const snackbar = useSnackbar();

const isEdit = computed(() => !!route.params.id);
const form = ref(null);
const saving = ref(false);
const imageFiles = ref(null);
const existingImages = ref([]); // Full image objects with IDs
const originalImages = ref([]); // Original images when page loaded

const formData = ref({
  name: "",
  level: "Premium",
  description: "",
  age: "",
  location: "",
  languages: [],
  specialties: [],
});

const languagesInput = ref("");
const specialtiesInput = ref("");

const rules = {
  required: (v) => !!v || "This field is required",
};

const descriptionError = computed(() => {
  if (!formData.value.description || formData.value.description.trim() === "") {
    return "Description is required";
  }
  return "";
});

// Format existing images for UploadImage component
// The component expects objects with a string 'url' property
const existingImagesForUpload = computed(() => {
  return existingImages.value
    .map((img) => {
      // Ensure we have a string URL
      const imageUrl =
        typeof img === "string" ? img : img.url || img.image_url || "";

      // Return object with id and url (both as strings)
      return {
        id: String(img.id || img.imageId || ""),
        url: String(imageUrl),
        image_url: String(imageUrl), // Alias for compatibility
      };
    })
    .filter((img) => img.url); // Filter out any invalid entries
});

const handleExistingImageRemoved = ({ index }) => {
  // Remove image from existingImages array
  // The backend will handle file deletion when we send removedImageIds
  if (index >= 0 && index < existingImages.value.length) {
    const removed = existingImages.value.splice(index, 1)[0];
    console.log("Removed image from UI:", {
      index,
      removed,
      remainingCount: existingImages.value.length,
    });
  }
};

watch([languagesInput, specialtiesInput], () => {
  formData.value.languages = languagesInput.value
    .split(",")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  formData.value.specialties = specialtiesInput.value
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
});

const loadTalent = async () => {
  if (!isEdit.value) return;

  try {
    const response = await talentService.getById(route.params.id);
    if (response.success) {
      const data = response.data;
      formData.value = {
        name: data.name,
        level: data.level,
        description: data.description || "",
        age: data.age || "",
        location: data.location || "",
        languages: data.languages || [],
        specialties: data.specialties || [],
      };
      languagesInput.value = data.languages?.join(", ") || "";
      specialtiesInput.value = data.specialties?.join(", ") || "";

      // Store both original and current images (deep copy to track changes)
      const loadedImages = data.images || [];
      console.log("Loaded images from API:", loadedImages);

      // Ensure we have proper objects with id and url
      // Convert IDs to numbers for consistent comparison
      originalImages.value = loadedImages
        .map((img) => {
          const id = img.id || img.imageId;
          return {
            id:
              typeof id === "string"
                ? parseInt(id, 10)
                : typeof id === "number"
                ? id
                : null,
            imageId:
              typeof id === "string"
                ? parseInt(id, 10)
                : typeof id === "number"
                ? id
                : null,
            url: img.url || img.image_url || "",
            image_url: img.url || img.image_url || "",
          };
        })
        .filter((img) => img.id !== null);

      existingImages.value = originalImages.value.map((img) => ({ ...img }));

      console.log("Stored original images:", originalImages.value);
      console.log("Stored existing images:", existingImages.value);
    }
  } catch (error) {
    console.error("Error loading talent:", error);
    snackbar.error("Failed to load talent");
  }
};

const handleSubmit = async () => {
  // Validate description separately since it's not a v-form field
  if (!formData.value.description || formData.value.description.trim() === "") {
    snackbar.error("Description is required");
    return;
  }

  const { valid } = await form.value.validate();
  if (!valid) return;

  saving.value = true;

  try {
    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.value.name);
    formDataToSend.append("level", formData.value.level);
    formDataToSend.append("description", formData.value.description);
    if (formData.value.age) formDataToSend.append("age", formData.value.age);
    if (formData.value.location)
      formDataToSend.append("location", formData.value.location);
    if (formData.value.languages.length > 0) {
      formDataToSend.append(
        "languages",
        JSON.stringify(formData.value.languages)
      );
    }
    if (formData.value.specialties.length > 0) {
      formDataToSend.append(
        "specialties",
        JSON.stringify(formData.value.specialties)
      );
    }

    // Add new images (files to upload)
    if (
      imageFiles.value &&
      Array.isArray(imageFiles.value) &&
      imageFiles.value.length > 0
    ) {
      imageFiles.value.forEach((file) => {
        if (file instanceof File) {
          formDataToSend.append("images", file);
        }
      });
    }

    // Calculate removed image IDs by comparing original images with remaining existing images
    if (
      isEdit.value &&
      originalImages.value &&
      originalImages.value.length > 0
    ) {
      console.log("=== Image Removal Check ===");
      console.log(
        "Original images:",
        originalImages.value.map((img) => ({ id: img.id, url: img.url }))
      );
      console.log(
        "Existing images:",
        existingImages.value.map((img) => ({ id: img.id, url: img.url }))
      );

      // Get IDs of images that are still present (from existingImages)
      const remainingImageIds = existingImages.value
        .map((img) => {
          const id = img.id || img.imageId;
          return typeof id === "string"
            ? parseInt(id, 10)
            : typeof id === "number"
            ? id
            : null;
        })
        .filter((id) => id !== null && id !== undefined && !isNaN(id));

      console.log("Remaining image IDs:", remainingImageIds);

      // Find images that were in original but are not in remaining (i.e., removed)
      const removedImageIds = originalImages.value
        .map((img) => {
          const id = img.id || img.imageId;
          return typeof id === "string"
            ? parseInt(id, 10)
            : typeof id === "number"
            ? id
            : null;
        })
        .filter((id) => id !== null && id !== undefined && !isNaN(id))
        .filter((id) => !remainingImageIds.includes(id));

      console.log("Removed image IDs:", removedImageIds);

      // Send removed image IDs to backend for deletion
      // Backend will delete both the file from /uploads/talents and the database record
      if (removedImageIds.length > 0) {
        formDataToSend.append(
          "removedImageIds",
          JSON.stringify(removedImageIds)
        );
        console.log("Sending removedImageIds to backend:", removedImageIds);
      } else {
        console.log("No images to remove");
      }
    }

    let response;
    if (isEdit.value) {
      response = await talentService.update(route.params.id, formDataToSend);
    } else {
      response = await talentService.create(formDataToSend);
    }

    if (response.success) {
      snackbar.success(
        `Talent ${isEdit.value ? "updated" : "created"} successfully`
      );
      router.push("/admin/dashboard/talents");
    }
  } catch (error) {
    console.error("Error saving talent:", error);
    snackbar.error(error.response?.data?.message || "Failed to save talent");
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadTalent();
});
</script>
