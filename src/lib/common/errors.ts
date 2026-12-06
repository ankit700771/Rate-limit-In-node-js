export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

// Generic: createError(404, "User not found")
export function createError(statusCode: number, message: string) {
  return new AppError(statusCode, message);
}

// Common shortcuts. Usage: throw badRequest("Invalid email")
export const badRequest = (message = "Bad request") => createError(400, message);
export const unauthorized = (message = "Unauthorized") => createError(401, message);
export const forbidden = (message = "Forbidden") => createError(403, message);
export const notFound = (message = "Not found") => createError(404, message);
export const conflict = (message = "Conflict") => createError(409, message);
export const unprocessable = (message = "Unprocessable entity") => createError(422, message);
export const tooManyRequests = (message = "Too many requests") => createError(429, message);
export const internalError = (message = "Internal server error") => createError(500, message);
