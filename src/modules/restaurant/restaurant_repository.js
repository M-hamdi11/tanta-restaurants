import { BaseRepository } from "../../repositories/base_repository.js";
import { Restaurant } from "../../models/restaurant_schema/restaurant_schema.js";

export class RestaurantRepository extends BaseRepository {
  constructor() {
    super(Restaurant);
  }

  async findAllActive(filter = {}) {
    return await this.findAll(
      { ...filter, isActive: true },
      {
        select: "name slug tagline logo cover whatsapp address.city address.ar address.en cuisineCategoryIds",
        sort: { createdAt: -1 },
      }
    );
  }

  async findActiveById(id) {
    return await this.findOne({ _id: id, isActive: true });
  }

  async existsActive(id) {
    return await this.exists({ _id: id, isActive: true });
  }
}

export const restaurantRepository = new RestaurantRepository();
