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

// Products
export const getAllProducts = async () => {
  const { data } = await api.get("/products");
  return data;
};

export const createProduct = async (productData) => {
  const { data } = await api.post("/products", productData);
  return data;
};

export const updateProduct = async (id, productData) => {
  const { data } = await api.put(`/products/${id}`, productData);
  return data;
};

export const deleteProduct = async (id) => {
  const { data } = await api.delete(`/products/${id}`);
  return data;
};

// Orders
export const getAllOrders = async () => {
  const { data } = await api.get("/orders/admin/all");
  return data;
};

export const updateOrder = async (id, orderData) => {
  const { data } = await api.put(`/orders/admin/${id}`, orderData);
  return data;
};

export const deleteOrder = async (id) => {
  const { data } = await api.delete(`/orders/admin/${id}`);
  return data;
};

// Users
export const getAllUsers = async () => {
  const { data } = await api.get("/users/admin/all");
  return data;
};

export const updateUser = async (id, userData) => {
  const { data } = await api.put(`/users/admin/${id}`, userData);
  return data;
};

export const deleteUser = async (id) => {
  const { data } = await api.delete(`/users/admin/${id}`);
  return data;
};

// Affiliates
export const getAllAffiliates = async () => {
  const { data } = await api.get("/affiliates");
  return data;
};

export const updateAffiliate = async (id, affiliateData) => {
  const { data } = await api.put(`/affiliates/${id}`, affiliateData);
  return data;
};

export const deleteAffiliate = async (id) => {
  const { data } = await api.delete(`/affiliates/${id}`);
  return data;
};

// Analytics
export const getAnalytics = async () => {
  const { data } = await api.get("/analytics");
  return data;
};