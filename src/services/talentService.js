import api from "./api.js";

export const talentService = {
  async getAll() {
    const response = await api.get("/talents");
    return response.data;
  },

  async getById(id) {
    const response = await api.get(`/talents/${id}`);
    return response.data;
  },

  async create(formData) {
    const response = await api.post("/talents", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  async update(id, formData) {
    const response = await api.patch(`/talents/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  async delete(id) {
    const response = await api.delete(`/talents/${id}`);
    return response.data;
  },

  async deleteImage(talentId, imageId) {
    const response = await api.delete(`/talents/${talentId}/images/${imageId}`);
    return response.data;
  },
};
