import api from "../../../lib/axios";

// جلب قائمة المنقّلين
export const getAdminMovers = async () => {
  const response = await api.get("/api/v1/admin/movers");
  return response.data.data;
};

// إضافة منقّل جديد
export const createMover = async (moverData) => {
  const response = await api.post("/api/v1/admin/movers", moverData);

  return response.data;
};

// تغيير حالة المنقّل (تفعيل / إيقاف)
export const updateMoverStatus = async ({ id, isActive }) => {
  const response = await api.patch(`/api/v1/admin/movers/${id}/status`, {
    isActive,
  });

  return response.data;
};
