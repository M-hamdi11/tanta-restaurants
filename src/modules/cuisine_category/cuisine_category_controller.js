import { getCuisineCategories } from "./cuisine_category_service.js";

export const listCuisineCategories = async (req, res, next) => {
  try {
    const categories = await getCuisineCategories();
    res.status(200).json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    next(error);
  }
};
