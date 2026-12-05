import api from "../../../lib/axios";

// جلب طلبات موظف النقل
export const getMoverOrders = async (params = {}) => {
  const response = await api.get("/api/v1/mover/orders", {
    params,
  });

  return response.data.data;
};

// قبول أو رفض الطلب
export const decideMoverOrder = async ({ id, decision, rejectionReason }) => {
  const payload =
    decision === "REJECTED" ? { decision, rejectionReason } : { decision };

  const response = await api.post(
    `/api/v1/mover/orders/${id}/decision`,
    payload,
  );

  return response.data;
};

// تحديث مرحلة تنفيذ الطلب
export const updateMoverOrderStage = async ({ id, stage, reason }) => {
  const response = await api.patch(`/api/v1/mover/orders/${id}/stage`, {
    stage,
    reason,
  });

  return response.data;
};
