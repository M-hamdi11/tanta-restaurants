import { createOrder, getOrder } from "./order_service.js";

export const placeOrder = async (req, res, next) => {
  try {
    const { order, restaurant, whatsapp } = await createOrder(req.params.restaurantId, req.body);
    res.status(201).json({ success: true, data: order, restaurant, whatsapp });
  } catch (error) {
    next(error);
  }
};

export const getRestaurantOrder = async (req, res, next) => {
  try {
    const { order, restaurant, whatsapp } = await getOrder(req.params.restaurantId, req.params.id);
    res.status(200).json({ success: true, data: order, restaurant, whatsapp });
  } catch (error) {
    next(error);
  }
};
