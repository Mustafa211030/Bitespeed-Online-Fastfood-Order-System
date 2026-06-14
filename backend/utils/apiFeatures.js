/**
 * Chainable query builder for Mongoose.
 * Usage:
 *   const features = new APIFeatures(MenuItem.find(), req.query)
 *     .filter()
 *     .search(['name','description','tags'])
 *     .sort()
 *     .paginate();
 *   const docs = await features.query.lean();
 */
class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  /** Remove reserved params and apply remaining as MongoDB filters */
  filter() {
    const reserved = ['page', 'limit', 'sort', 'fields', 'search'];
    const obj = { ...this.queryString };
    reserved.forEach((k) => delete obj[k]);

    // Convert operators: gte → $gte etc.
    let str = JSON.stringify(obj);
    str = str.replace(/\b(gte|gt|lte|lt|ne|in|nin)\b/g, (m) => `$${m}`);
    this.query = this.query.find(JSON.parse(str));
    return this;
  }

  /** Full-text or regex search across given fields */
  search(fields = []) {
    const q = this.queryString.search;
    if (!q || q.trim().length < 2) return this;

    const conditions = fields.map((f) => ({ [f]: { $regex: q.trim(), $options: 'i' } }));
    this.query = this.query.find({ $or: conditions });
    return this;
  }

  /** Sort by query param or default */
  sort(defaultSort = '-createdAt') {
    const sortBy = this.queryString.sort
      ? this.queryString.sort.replace(/,/g, ' ')
      : defaultSort;
    this.query = this.query.sort(sortBy);
    return this;
  }

  /** Select specific fields */
  fields() {
    if (this.queryString.fields) {
      const f = this.queryString.fields.replace(/,/g, ' ');
      this.query = this.query.select(f);
    }
    return this;
  }

  /** Limit + skip pagination */
  paginate(defaultLimit = 20) {
    const page  = Math.max(1, parseInt(this.queryString.page,  10) || 1);
    const limit = Math.min(100, parseInt(this.queryString.limit, 10) || defaultLimit);
    this.query  = this.query.skip((page - 1) * limit).limit(limit);
    this._page  = page;
    this._limit = limit;
    return this;
  }
}

module.exports = APIFeatures;
