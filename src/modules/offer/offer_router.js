import { Router } from "express";
import { getRestaurantOffers, postOffer, patchOffer, removeOffer } from "./offer_controller.js";

const router = Router({ mergeParams: true });
router.get("/", getRestaurantOffers);
router.post("/", postOffer);
router.patch("/:id", patchOffer);
router.delete("/:id", removeOffer);

export default router;
