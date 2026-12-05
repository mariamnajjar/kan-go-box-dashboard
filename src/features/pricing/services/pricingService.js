import api from "../../../lib/axios";

// جلب سعر الصندوق الحالي
export const getAdminPricing = async () => {
  const response = await api.get("/api/v1/admin/pricing");
  return response.data.data;
};

// تحديث سعر الصندوق
export const updateAdminPricing = async (price) => {
  const response = await api.patch("/api/v1/admin/pricing", {
    boxRentalPrice: String(price),
  });

  return response.data;
};
