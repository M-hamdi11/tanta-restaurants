import * as restaurantService from "./restaurant_service.js";

export const getRestaurants = async (req, res, next) => {
  try {
    const restaurants = await restaurantService.getAllRestaurants({ cuisine: req.query.cuisine });

    res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants,
    });
  } catch (error) {
    next(error);
  }
};

export const getRestaurant = async (req, res, next) => {
  try {
    const restaurant = await restaurantService.getRestaurantById(req.params.id);

    res.status(200).json({
      success: true,
      data: restaurant,
    });
  } catch (error) {
    next(error);
  }
};
