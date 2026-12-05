import api from "../../../lib/axios";

// جلب الخدمات
export const getAdminServices = async () => {
  const response = await api.get("/api/v1/admin/services");
  return response.data.data.items;
};

// إضافة خدمة
export const createService = async (serviceData) => {
  const response = await api.post("/api/v1/admin/services", serviceData);

  return response.data;
};

// تعديل خدمة
// تعديل خدمة
export const updateService = async ({ id, serviceData }) => {
  const response = await api.put(`/api/v1/admin/services/${id}`, serviceData);

  return response.data;
};
// حذف خدمة
export const deleteService = async (id) => {
  const response = await api.delete(`/api/v1/admin/services/${id}`);

  return response.data;
};
// تفعيل أو إيقاف الخدمة
export const toggleService = async (id) => {
  const response = await api.patch(`/api/v1/admin/services/${id}/toggle`);

  return response.data;
};
