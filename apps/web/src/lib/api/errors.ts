export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface BackendErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export function isBackendErrorBody(body: unknown): body is BackendErrorBody {
  return (
    typeof body === "object" &&
    body !== null &&
    "success" in body &&
    (body as { success: unknown }).success === false &&
    "error" in body &&
    typeof (body as BackendErrorBody).error === "object" &&
    typeof (body as BackendErrorBody).error.code === "string" &&
    typeof (body as BackendErrorBody).error.message === "string"
  );
}
