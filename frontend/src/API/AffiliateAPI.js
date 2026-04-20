import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: BASE_URL,
});

export const registerAffiliate = async (payload) => {
  const { data } = await api.post("/affiliates/register", payload);
  return data;
};

export const getAffiliateByCode = async (referralCode) => {
  const { data } = await api.get(`/affiliates/${referralCode}`);
  return data;
};