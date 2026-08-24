import api from "./axios";

export async function loginUser(data) {
  const response = await api.post("/auth/login/", data);
  return response.data;
}

export async function getProfile() {
  const response = await api.get("/auth/profile/");
  return response.data;
}

export async function getDashboardAnalytics() {

    const response = await api.get(
        "/dashboard/analytics/"
    );

    return response.data;

}