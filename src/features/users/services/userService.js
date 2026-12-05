import api from "../../../lib/axios";

export const getAdminCustomers = async () => {
  const response = await api.get("/api/v1/admin/customers");
  return response.data.data;
};
