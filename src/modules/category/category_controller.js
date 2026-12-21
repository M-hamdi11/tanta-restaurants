import * as categoryService from "./category_service.js";

export const getCategories = async (req, res, next) => {
  try {
    const restaurantId = req.params.restaurantId || req.query.restaurantId;
    const categories = await categoryService.getAllCategories({ restaurantId });

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategory = async (req, res, next) => {
  try {
    const category = await categoryService.getCategoryById(
      req.params.id,
      req.params.restaurantId
    );

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};