import api from "../../../lib/axios";

// جلب الطلبات مع البحث والتصفية
export const getAdminOrders = async (params = {}) => {
  const response = await api.get("/api/v1/admin/orders", {
    params,
  });

  return response.data.data;
};

// جلب تفاصيل طلب محدد
export const getAdminOrderDetails = async (id) => {
  const response = await api.get(`/api/v1/admin/orders/${id}`);

  return response.data.data;
};

// تعيين موظف نقل للطلب
export const assignMoverToOrder = async ({ id, moverId }) => {
  const response = await api.patch(`/api/v1/admin/orders/${id}/assign-mover`, {
    moverId,
  });

  return response.data;
};

// تصحيح مرحلة تنفيذ الطلب
export const updateAdminOrderStage = async ({ id, stage, reason }) => {
  const response = await api.patch(`/api/v1/admin/orders/${id}/stage`, {
    stage,
    reason,
  });

  return response.data;
};
