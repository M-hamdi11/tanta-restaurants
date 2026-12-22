import { CuisineCategory } from "../../models/cuisine_category_schema/cuisine_category_schema.js";

export const getCuisineCategories = async () => {
  return await CuisineCategory.find({ isActive: true }).sort({ order: 1, name: 1 }).lean();
};
