import { Router } from "express";
import { getOffers } from "./offer_controller.js";

const router = Router();
router.get("/", getOffers);
export default router;
