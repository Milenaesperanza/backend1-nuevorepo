export class ServicesService {
  constructor(repository) {
    this.repository = repository;
  }

  async getServices(filters = {}) {
    const {
      category,
      available,
      search,
      page = 1,
      limit = 10,
      sortBy = 'id',
      order = 'asc',
      withMeta = false,
    } = filters;
    if (typeof this.repository.getPage === 'function' && withMeta) {
      const pageResult = await this.repository.getPage({
        category,
        available,
        search,
        page,
        limit,
        sortBy,
        order,
      });
      if (pageResult) return pageResult;
    }

    const normalizedSearch = search?.toLowerCase().trim();

    const filteredServices = (await this.repository.getAll()).filter((service) => {
      const matchesCategory = category
        ? service.category.toLowerCase() === category.toLowerCase()
        : true;
      const matchesAvailable = available === undefined
        ? true
        : service.available === (available === true || available === 'true');
      const matchesSearch = normalizedSearch
        ? [service.name, service.description, service.category]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(normalizedSearch))
        : true;

      return matchesCategory && matchesAvailable && matchesSearch;
    });

    filteredServices.sort((first, second) => {
      const firstValue = first[sortBy];
      const secondValue = second[sortBy];
      const comparison = typeof firstValue === 'string'
        ? firstValue.localeCompare(secondValue, 'es', { sensitivity: 'base' })
        : Number(firstValue) - Number(secondValue);
      return order === 'desc' ? -comparison : comparison;
    });

    if (!withMeta) return filteredServices;

    const currentPage = Number(page);
    const pageSize = Number(limit);
    const total = filteredServices.length;
    const totalPages = Math.ceil(total / pageSize);
    const offset = (currentPage - 1) * pageSize;

    return {
      services: filteredServices.slice(offset, offset + pageSize),
      total,
      page: currentPage,
      limit: pageSize,
      totalPages,
      hasPrevPage: currentPage > 1,
      hasNextPage: currentPage < totalPages,
    };
  }

  async getServiceById(id) {
    return this.repository.getById(id);
  }

  async getServiceDocumentById(id) {
    return this.repository.getDocumentById(id);
  }

  async getServiceByMongoId(id) {
    return this.repository.getByMongoId(id);
  }

  async createService(serviceData) {
    if (serviceData?.id !== undefined) {
      throw new Error('El id se genera automáticamente y no debe enviarse al agregar un servicio.');
    }

    const service = {
      id: await this.#nextId(),
      ...this.#normalizeService(serviceData),
    };
    return this.repository.create(service);
  }

  async updateService(id, updatedData) {
    const currentService = await this.repository.getById(id);
    if (!currentService) return null;

    if (updatedData?.id !== undefined && updatedData.id !== id) {
      throw new Error('El id de un servicio no se puede modificar.');
    }

    const updatedService = {
      id,
      ...this.#normalizeService({ ...currentService, ...updatedData, id }),
    };
    return this.repository.update(id, updatedService);
  }

  async deleteService(id) {
    return this.repository.delete(id);
  }

  #normalizeService(service) {
    if (!service || typeof service !== 'object') {
      throw new Error('Los datos del servicio son obligatorios.');
    }

    const requiredFields = ['name', 'description', 'duration', 'price', 'category', 'available'];
    const missingFields = requiredFields.filter(
      (field) => service[field] === undefined || service[field] === null
    );
    if (missingFields.length > 0) {
      throw new Error(`Faltan propiedades obligatorias: ${missingFields.join(', ')}.`);
    }

    const normalized = {
      name: service.name?.trim(),
      description: service.description?.trim(),
      category: service.category?.trim(),
      price: Number(service.price),
      duration: Number(service.duration),
      available: service.available,
    };

    if (!normalized.name || !normalized.description || !normalized.category) {
      throw new Error('name, description y category no pueden estar vacíos.');
    }
    if (!Number.isFinite(normalized.price) || normalized.price < 0) {
      throw new Error('El precio del servicio debe ser un número mayor o igual a 0.');
    }
    if (!Number.isInteger(normalized.duration) || normalized.duration <= 0) {
      throw new Error('La duración debe ser un número entero mayor a 0.');
    }
    if (typeof normalized.available !== 'boolean') {
      throw new Error('available debe ser un valor booleano.');
    }

    return normalized;
  }

  async #nextId() {
    const services = await this.repository.getAll();
    const numericIds = services
      .map((service) => Number.parseInt(String(service.id).replace(/^service-/, ''), 10))
      .filter(Number.isInteger);
    const nextNumber = numericIds.length > 0 ? Math.max(...numericIds) + 1 : 1;
    return `service-${nextNumber}`;
  }
}
