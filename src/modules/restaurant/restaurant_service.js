import { restaurantRepository } from "./restaurant_repository.js";
import { AppError } from "../../utils/AppError.js";
import { assertValidObjectId } from "../../utils/validateObjectId.js";
import { CuisineCategory } from "../../models/cuisine_category_schema/cuisine_category_schema.js";

export const getAllRestaurants = async ({ cuisine } = {}) => {
  const filter = {};
  if (cuisine !== undefined) {
    if (typeof cuisine !== "string" || !cuisine.trim()) {
      throw new AppError("Invalid cuisine", 400);
    }
    const category = await CuisineCategory.findOne({
      slug: cuisine.trim().toLowerCase(),
      isActive: true,
    }).lean();
    if (!category) throw new AppError("Cuisine category not found", 404);
    filter.cuisineCategoryIds = category._id;
  }
  return await restaurantRepository.findAllActive(filter);
};

export const getRestaurantById = async (id) => {
  assertValidObjectId(id, "restaurant id");

  const restaurant = await restaurantRepository.findActiveById(id);

  if (!restaurant) {
    throw new AppError("Restaurant not found", 404);
  }

  return restaurant;
};
