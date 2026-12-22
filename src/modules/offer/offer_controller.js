import * as offerService from "./offer_service.js";

export const getOffers = async (req, res, next) => {
  try {
    const offers = await offerService.listActiveOffers();
    res.status(200).json({ success: true, count: offers.length, data: offers });
  } catch (error) {
    next(error);
  }
};

export const getRestaurantOffers = async (req, res, next) => {
  try {
    const offers = await offerService.listRestaurantOffers(req.params.restaurantId);
    res.status(200).json({ success: true, count: offers.length, data: offers });
  } catch (error) {
    next(error);
  }
};

export const postOffer = async (req, res, next) => {
  try {
    const offer = await offerService.createOffer(req.params.restaurantId, req.body);
    res.status(201).json({ success: true, data: offer });
  } catch (error) {
    next(error);
  }
};

export const patchOffer = async (req, res, next) => {
  try {
    const offer = await offerService.updateOffer(req.params.restaurantId, req.params.id, req.body);
    res.status(200).json({ success: true, data: offer });
  } catch (error) {
    next(error);
  }
};

export const removeOffer = async (req, res, next) => {
  try {
    await offerService.deleteOffer(req.params.restaurantId, req.params.id);
    res.status(200).json({ success: true, message: "Offer deleted" });
  } catch (error) {
    next(error);
  }
};
