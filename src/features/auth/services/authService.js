import api from "../../../lib/axios";

// تسجيل الدخول
export const login = async (email, password) => {
  const response = await api.post("/api/v1/auth/login", {
    email: email.trim().toLowerCase(),
    password,
  });

  const data = response.data.data;

  localStorage.setItem("kan-go-box-access-token", data.accessToken);
  localStorage.setItem("kan-go-box-refresh-token", data.refreshToken);
  localStorage.setItem("kan-go-box-user", JSON.stringify(data.user));

  return data;
};

// تجديد التوكن
export const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem("kan-go-box-refresh-token");

  if (!refreshToken) {
    throw new Error("لا يوجد Refresh Token");
  }

  const response = await api.post("/api/v1/auth/refresh", {
    refreshToken,
  });

  const data = response.data.data;

  localStorage.setItem("kan-go-box-access-token", data.accessToken);
  localStorage.setItem("kan-go-box-refresh-token", data.refreshToken);

  return data;
};

// تسجيل الخروج
export const logout = () => {
  localStorage.removeItem("kan-go-box-access-token");
  localStorage.removeItem("kan-go-box-refresh-token");
  localStorage.removeItem("kan-go-box-user");
};
