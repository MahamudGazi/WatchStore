import axios from "axios";
import { storage } from "../utils/storage";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
});

api.interceptors.request.use((config) => {
  const token = storage.getAccessToken();

  console.log("========== REQUEST ==========");
  console.log("URL:", config.url);
  console.log("TOKEN:", token);
  console.log("AUTH HEADER:", token ? `Bearer ${token}` : "NO TOKEN");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;