import mongoose from "mongoose";
import { AppError } from "./AppError.js";

export const assertValidObjectId = (id, label = "id") => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(`Invalid ${label}`, 400);
  }
};
