import { AppError } from "./appError.js";
import { ErrorCodes } from "../constants/errorCodes.js";

export class ValidationError extends AppError {
  constructor(message: string = "Validation failed") {
    super(ErrorCodes.VALIDATION_ERROR, message, 400);
    this.name = "ValidationError";
  }
}
