import { createOrder } from "./order_service.js";

export const placeOrder = async (req, res, next) => {
  try {
    const order = await createOrder(req.params.restaurantId, req.body);
    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};
