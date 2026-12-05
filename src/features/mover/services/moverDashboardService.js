import api from "../../../lib/axios";

export const getMoverDashboard = async () => {
  const response = await api.get("/api/v1/mover/dashboard");
  return response.data.data;
};
