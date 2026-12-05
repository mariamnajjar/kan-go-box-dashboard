import api from "../../../lib/axios";

// جلب جميع حسابات المشرفين
export const getAdminAccounts = async () => {
  const response = await api.get("/api/v1/admin/admins");

  return response.data.data;
};

// إنشاء حساب مشرف جديد
export const createAdminAccount = async (adminData) => {
  const response = await api.post("/api/v1/admin/admins", adminData);

  return response.data;
};

// تفعيل أو تعطيل حساب مشرف
export const updateAdminStatus = async ({ id, isActive }) => {
  const response = await api.patch(`/api/v1/admin/admins/${id}/status`, {
    isActive,
  });

  return response.data;
};
