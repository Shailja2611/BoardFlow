import api from "../api/axios";

export interface User {
  id: string;
  username: string;
  email: string;
  avatar: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export async function loginUser(email: string, password: string) {
  const { data } = await api.post<AuthResponse>("/auth/login", { email, password });
  return data;
}

export async function getCurrentUser() {
  const { data } = await api.get<{ user: User }>("/auth/user");
  return data.user;
}

export async function registerUser(username: string, email: string, password: string) {
  const { data } = await api.post<AuthResponse>("/auth/register", { username, email, password });
  return data;
}