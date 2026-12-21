import { Router } from "express";
import { getItems, getItem } from "./item_controller.js";

const router = Router();

router.get("/", getItems);
router.get("/restaurant/:restaurantId", getItems);
router.get("/restaurant/:restaurantId/category/:categoryId", getItems);
router.get("/category/:categoryId", getItems);
router.get("/:id", getItem);

export default router;
