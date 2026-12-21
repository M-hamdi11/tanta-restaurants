import { restaurantRepository } from "./restaurant_repository.js";
import { AppError } from "../../utils/AppError.js";
import { assertValidObjectId } from "../../utils/validateObjectId.js";

export const getAllRestaurants = async () => {
  return await restaurantRepository.findAllActive();
};

export const getRestaurantById = async (id) => {
  assertValidObjectId(id, "restaurant id");

  const restaurant = await restaurantRepository.findActiveById(id);

  if (!restaurant) {
    throw new AppError("Restaurant not found", 404);
  }

  return restaurant;
};
