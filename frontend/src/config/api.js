import axios from "axios";
import { getAccessToken } from "../services/authService";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 35000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach Cognito JWT token to every API request
api.interceptors.request.use(
  async (config) => {
    const token = await getAccessToken();

    config.headers.Authorization = `Bearer ${token}`;

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;