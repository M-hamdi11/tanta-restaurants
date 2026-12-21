import { Router } from "express";
import { placeOrder } from "./order_controller.js";

const router = Router({ mergeParams: true });

router.post("/", placeOrder);

export default router;
