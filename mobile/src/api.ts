import axios from "axios";
import { getToken } from "./services/session";

export const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://192.168.1.10:4000/api";
export const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL || API_URL.replace(/\/api$/, "");
export const api = axios.create({ baseURL: API_URL, timeout: 15000 });
api.interceptors.request.use(async config => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
