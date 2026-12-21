import { categoryRepository } from "./category_repository.js";
import { restaurantRepository } from "../restaurant/restaurant_repository.js";
import { AppError } from "../../utils/AppError.js";
import { assertValidObjectId } from "../../utils/validateObjectId.js";

export const getAllCategories = async ({ restaurantId } = {}) => {
  const filter = {};

  if (restaurantId) {
    assertValidObjectId(restaurantId, "restaurant id");

    const restaurantExists = await restaurantRepository.existsActive(restaurantId);
    if (!restaurantExists) {
      throw new AppError("Restaurant not found", 404);
    }

    filter.restaurantId = restaurantId;
  }

  return await categoryRepository.findActive(filter);
};

export const getCategoryById = async (id, restaurantId) => {
  assertValidObjectId(id, "category id");

  if (restaurantId) {
    assertValidObjectId(restaurantId, "restaurant id");
  }

  const category = await categoryRepository.findActiveById(id, restaurantId);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return category;
};
