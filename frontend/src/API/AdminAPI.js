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

// Products
export const getAllProducts = async () => {
  const { data } = await API.get("/products");
  return data;
};

export const createProduct = async (productData) => {
  const { data } = await API.post("/products", productData);
  return data;
};

export const updateProduct = async (id, productData) => {
  const { data } = await API.put(`/products/${id}`, productData);
  return data;
};

export const deleteProduct = async (id) => {
  const { data } = await API.delete(`/products/${id}`);
  return data;
};

// Orders
export const getAllOrders = async () => {
  const { data } = await API.get("/orders/admin/all");
  return data;
};

export const updateOrder = async (id, orderData) => {
  const { data } = await API.put(`/orders/admin/${id}`, orderData);
  return data;
};

export const deleteOrder = async (id) => {
  const { data } = await API.delete(`/orders/admin/${id}`);
  return data;
};

// Users
export const getAllUsers = async () => {
  const { data } = await API.get("/users/admin/all");
  return data;
};

export const updateUser = async (id, userData) => {
  const { data } = await API.put(`/users/admin/${id}`, userData);
  return data;
};

export const deleteUser = async (id) => {
  const { data } = await API.delete(`/users/admin/${id}`);
  return data;
};

// Affiliates
export const getAllAffiliates = async () => {
  const { data } = await API.get("/affiliates");
  return data;
};

export const updateAffiliate = async (id, affiliateData) => {
  const { data } = await API.put(`/affiliates/${id}`, affiliateData);
  return data;
};

export const deleteAffiliate = async (id) => {
  const { data } = await API.delete(`/affiliates/${id}`);
  return data;
};

// Analytics
export const getAnalytics = async () => {
  const { data } = await API.get("/analytics");
  return data;
};