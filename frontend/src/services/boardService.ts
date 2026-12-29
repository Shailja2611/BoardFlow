import api from "../api/axios";

export interface Board {
  _id: string;
  title: string;
  updatedAt: string;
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