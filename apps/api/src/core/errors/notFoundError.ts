import { AppError } from "./appError.js";
import { ErrorCodes } from "../constants/errorCodes.js";

export class NotFoundError extends AppError {
  constructor(message: string = "Resource not found") {
    super(ErrorCodes.NOT_FOUND, message, 404);
    this.name = "NotFoundError";
  }
}
