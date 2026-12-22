import { Router } from "express";
import { placeOrder, getRestaurantOrder } from "./order_controller.js";

const router = Router({ mergeParams: true });

router.post("/", placeOrder);
router.get("/:id", getRestaurantOrder);

export default router;
