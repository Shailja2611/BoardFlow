import api from "../api/axios";
export type Role = "owner" | "editor" | "viewer";

export interface Board {
  _id: string;
  title: string;
  updatedAt: string;
}
export interface Member {
  id: string;
  username: string;
  email: string;
  role: "editor" | "viewer";
}

export async function getBoards() {
  const { data } = await api.get<{ boards: Board[] }>("/boards");
  return data.boards;
}

export async function getBoard(id: string) {
  const { data } = await api.get<{ board: Board }>(`/boards/${id}`);
  return data.board;
}

export async function createBoard(title: string) {
  const { data } = await api.post<{ board: Board }>("/boards", { title });
  return data.board;
}

export async function renameBoard(id: string, title: string) {
  const { data } = await api.put<{ board: Board }>(`/boards/${id}`, { title });
  return data.board;
}

export async function deleteBoard(id: string) {
  await api.delete(`/boards/${id}`);
}
export async function getMembers(id: string) {
  const { data } = await api.get<{ members: Member[] }>(`/boards/${id}/members`);
  return data.members;
}

export async function shareBoard(id: string, email: string, role: Member["role"]) {
  const { data } = await api.post<{ members: Member[] }>(`/boards/${id}/members`, { email, role });
  return data.members;
}

export async function removeMember(id: string, userId: string) {
  const { data } = await api.delete<{ members: Member[] }>(`/boards/${id}/members/${userId}`);
  return data.members;
}