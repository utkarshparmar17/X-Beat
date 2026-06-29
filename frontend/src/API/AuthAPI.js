import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/API";

const API = axios.create({
  baseURL: BASE_URL,
});

API.interceptors.request.use(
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
  const { data } = await API.post("/users/register", payload);
  return data;
};

export const login = async (payload) => {
  const { data } = await API.post("/users/login", payload);
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await API.get("/users/current-user");
  return data;
};

export const googleAuthUrl = `${BASE_URL}/users/google`;