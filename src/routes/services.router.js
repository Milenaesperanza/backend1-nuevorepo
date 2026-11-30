import express from 'express';
import { createServicesController } from '../controllers/services.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  createServiceSchema,
  serviceQuerySchema,
  updateServiceSchema,
} from '../schemas/service.schema.js';

export const createServicesRouter = (servicesService) => {
  const router = express.Router();
  const controller = createServicesController(servicesService);

  router.get('/', validate(serviceQuerySchema, 'query'), controller.getServices);
  router.post('/', validate(createServiceSchema), controller.createService);
  router.get('/:sid', controller.getServiceById);
  router.put('/:sid', validate(updateServiceSchema), controller.updateService);
  router.delete('/:sid', controller.deleteService);

  return router;
};
