import { BaseRepository } from "../../repositories/base_repository.js";
import { Offer } from "../../models/offer_schema/offer_schema.js";

export class OfferRepository extends BaseRepository {
  constructor() {
    super(Offer);
  }

  async findActive(restaurantId, now = new Date()) {
    return await this.findAll({
      ...(restaurantId ? { restaurantId } : {}),
      isActive: true,
      startsAt: { $lte: now },
      endsAt: { $gt: now },
    }, { sort: { startsAt: -1, _id: 1 } });
  }
}

export const offerRepository = new OfferRepository();
