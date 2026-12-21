export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.status_code = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
