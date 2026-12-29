import { isAxiosError } from "axios";

export function errorMessage(err: unknown) {
  if (isAxiosError(err) && err.response?.data?.message) {
    return err.response.data.message as string;
  }
  return "Can't reach the server. Check that the backend is running.";
}