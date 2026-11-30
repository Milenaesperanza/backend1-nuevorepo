import { ServiceModel } from '../models/service.model.js';

const toPublicService = (service) => {
  if (!service) return null;

  const plainService = service?.toObject?.() ?? service;
  const { _id, ...publicService } = plainService;
  return publicService;
};

export class ServicesMongoDao {
  async getAll() {
    const services = await ServiceModel.find().lean();
    return services.map(toPublicService);
  }

  async getPage({ category, available, search, page, limit, sortBy, order }) {
    const filters = {};

    if (category) {
      filters.category = new RegExp(`^${escapeRegExp(category.trim())}$`, 'i');
    }

    if (available !== undefined) {
      filters.available = available === true || available === 'true';
    }

    if (search?.trim()) {
      const searchExpression = new RegExp(escapeRegExp(search.trim()), 'i');
      filters.$or = [
        { name: searchExpression },
        { description: searchExpression },
        { category: searchExpression },
      ];
    }

    const currentPage = Number(page);
    const pageSize = Number(limit);
    const sortOrder = order === 'desc' ? -1 : 1;
    const [services, total] = await Promise.all([
      ServiceModel.find(filters)
        .sort({ [sortBy]: sortOrder })
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      ServiceModel.countDocuments(filters),
    ]);

    return {
      services: services.map(toPublicService),
      total,
      page: currentPage,
      limit: pageSize,
      totalPages: Math.ceil(total / pageSize),
      hasPrevPage: currentPage > 1,
      hasNextPage: currentPage < Math.ceil(total / pageSize),
    };
  }

  async getById(id) {
    return toPublicService(await ServiceModel.findOne({ id }).lean());
  }

  async getDocumentById(id) {
    return ServiceModel.findOne({ id }).lean();
  }

  async getByMongoId(id) {
    return ServiceModel.findById(id).lean();
  }

  async create(service) {
    const createdService = await ServiceModel.create(service);
    return toPublicService(createdService);
  }

  async update(id, service) {
    return ServiceModel.findOneAndUpdate({ id }, service, {
      returnDocument: 'after',
      runValidators: true,
    }).lean().then(toPublicService);
  }

  async delete(id) {
    return ServiceModel.findOneAndDelete({ id }).lean().then(toPublicService);
  }
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
