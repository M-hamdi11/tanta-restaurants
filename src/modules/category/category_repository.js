import { BaseRepository } from "../../repositories/base_repository.js";
import { Category } from "../../models/category_schema/category_schema.js";

export class CategoryRepository extends BaseRepository {
  constructor() {
    super(Category);
  }

  async findActive(filter = {}) {
    return await this.findAll(
      { ...filter, isActive: true },
      { sort: { order: 1, createdAt: 1 } }
    );
  }

  async findActiveById(id, restaurantId) {
    const filter = { _id: id, isActive: true };
    if (restaurantId) {
      filter.restaurantId = restaurantId;
    }
    return await this.findOne(filter);
  }

  async existsActive(id, restaurantId) {
    const filter = { _id: id, isActive: true };
    if (restaurantId) {
      filter.restaurantId = restaurantId;
    }
    return await this.exists(filter);
  }
}

export const categoryRepository = new CategoryRepository();
