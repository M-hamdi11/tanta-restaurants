import { BaseRepository } from "../../repositories/base_repository.js";
import { Item } from "../../models/item_schema/item_schema.js";

export class ItemRepository extends BaseRepository {
  constructor() {
    super(Item);
  }

  async findItems(filter = {}) {
    return await this.findAll(filter, { sort: { order: 1, createdAt: 1 } });
  }

  async findItemById(id, restaurantId) {
    const filter = { _id: id };
    if (restaurantId) {
      filter.restaurantId = restaurantId;
    }
    return await this.findOne(filter);
  }
}

export const itemRepository = new ItemRepository();
