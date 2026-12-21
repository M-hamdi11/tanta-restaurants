export class BaseRepository {
  constructor(model) {
    if (!model) {
      throw new Error("Model is required for repository");
    }
    this.model = model;
  }

  _applyOptions(query, { select, sort, populate, skip, limit } = {}) {
    if (select) query = query.select(select);
    if (sort) query = query.sort(sort);
    if (populate) query = query.populate(populate);
    if (skip !== undefined) query = query.skip(skip);
    if (limit !== undefined) query = query.limit(limit);
    return query;
  }

  async findAll(filter = {}, options = {}) {
    const query = this._applyOptions(this.model.find(filter), options);
    return await query.lean();
  }

  async findOne(filter = {}, options = {}) {
    const query = this._applyOptions(this.model.findOne(filter), options);
    return await query.lean();
  }

  async findById(id, options = {}) {
    const query = this._applyOptions(this.model.findById(id), options);
    return await query.lean();
  }

  async exists(filter = {}) {
    return Boolean(await this.model.exists(filter));
  }

  async create(data) {
    const doc = await this.model.create(data);
    return doc.toObject();
  }

  async updateById(id, data, options = { new: true, runValidators: true }) {
    return await this.model.findByIdAndUpdate(id, data, options).lean();
  }

  async deleteById(id) {
    return await this.model.findByIdAndDelete(id).lean();
  }

  async count(filter = {}) {
    return await this.model.countDocuments(filter);
  }
}
