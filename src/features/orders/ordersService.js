import api from "../../../lib/axios";

// جلب قائمة الطلبات
export const getOrders = async (page = 1, limit = 20) => {
  const response = await api.get("/api/v1/admin/orders", {
    params: { page, limit },
  });

  return response.data.data;
};

// جلب تفاصيل طلب محدد
export const getOrderById = async (id) => {
  const response = await api.get(`/api/v1/admin/orders/${id}`);

  return response.data.data;
};

// تحديث مرحلة تنفيذ الطلب
export const updateOrderStage = async (orderId, stage, reason) => {
  const response = await api.patch(
    `
    /api/v1/admin/orders/${orderId}` / stage,
    {
      stage,
      reason,
    },
  );

  return response.data;
};
