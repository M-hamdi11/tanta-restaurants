import { Router } from "express";
import { listCuisineCategories } from "./cuisine_category_controller.js";

const router = Router();
router.get("/", listCuisineCategories);

export default router;
