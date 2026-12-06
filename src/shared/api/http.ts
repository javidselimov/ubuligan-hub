import axios, { isAxiosError, type AxiosError } from "axios";
import { toast } from "sonner";

import { ApiError, createApiError } from "./api-error";

/**
 * The single axios instance. This app has no backend and no auth:
 * relative URLs hit the static host (e.g. /skills.json), absolute URLs hit public
 * GitHub endpoints (raw.githubusercontent.com). No token / refresh interceptors.
 */
export const http = axios.create({
  baseURL: "/",
  timeout: 15_000,
});

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (isAxiosError(error)) {
    return error.response
      ? createApiError(error.response.status, error.response.data, error.message)
      : new ApiError(error.message, null, error.code);
  }
  return new ApiError("Unexpected error", null);
}

function rejectWithApiError(error: AxiosError): Promise<never> {
  const apiError = toApiError(error);
  if (apiError.status !== null && apiError.status >= 500) {
    // the ONLY place a 5xx is toasted; fixed id → Query retries don't stack toasts
    toast.error("Something went wrong. Please try again.", { id: "server-error" });
  }
  return Promise.reject(apiError);
}

http.interceptors.response.use((response) => response, rejectWithApiError);
