import { Router } from "express";
import { getCategories, getCategory } from "./category_controller.js";

const router = Router();

router.get("/", getCategories);
router.get("/restaurant/:restaurantId", getCategories);
router.get("/:id", getCategory);

export default router;
