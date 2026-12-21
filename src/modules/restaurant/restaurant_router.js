import { Router } from "express";
import { getRestaurants, getRestaurant } from "./restaurant_controller.js";

const router = Router();

router.get("/", getRestaurants);
router.get("/:id", getRestaurant);

export default router;
