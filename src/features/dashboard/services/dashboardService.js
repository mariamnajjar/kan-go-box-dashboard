import api from "../../../lib/axios";

export const getAdminDashboard = async () => {
  const response = await api.get("/api/v1/admin/dashboard");
  return response.data.data;
};
