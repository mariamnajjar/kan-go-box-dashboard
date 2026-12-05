import api from "../lib/axios";

export const getServices = async () => {
  const response = await api.get("/api/v1/services");
  return response.data;
};
