import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const signup = async (payload) => {
  const { data } = await api.post("/users/register", payload);
  return data;
};

export const login = async (payload) => {
  const { data } = await api.post("/users/login", payload);
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await api.get("/users/current-user");
  return data;
};

export const googleAuthUrl = `${BASE_URL}/users/google`;