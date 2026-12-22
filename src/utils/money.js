import { AppError } from "./AppError.js";

export const toMinorUnits = (price) => {
  const units = Math.round(price * 100);
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0 ||
      !Number.isSafeInteger(units) || Math.abs(price * 100 - units) > 0.000001) {
    throw new AppError("Invalid monetary value", 500);
  }
  return units;
};

export const checkedUnits = (units) => {
  if (!Number.isSafeInteger(units) || units < 0) throw new AppError("Order total is too large", 400);
  return units;
};
