import * as itemService from "./item_service.js";

export const getItems = async (req, res, next) => {
  try {
    const restaurantId = req.params.restaurantId || req.query.restaurantId;
    const categoryId =
      req.params.categoryId || req.query.categoryId || req.query.category;
    const { isAvailable, isFeatured, search } = req.query;

    const items = await itemService.getAllItems({
      restaurantId,
      categoryId,
      isAvailable,
      isFeatured,
      search,
    });

    res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

export const getItem = async (req, res, next) => {
  try {
    const item = await itemService.getItemById(
      req.params.id,
      req.params.restaurantId
    );

    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};
