import { BaseRepository } from "../../repositories/base_repository.js";
import { Order } from "../../models/order_schema/order_schema.js";

export class OrderRepository extends BaseRepository {
  constructor() {
    super(Order);
  }
}

export const orderRepository = new OrderRepository();
