import { z } from 'zod';

const serviceFields = {
  name: z.string().trim().min(1, 'name no puede estar vacío.'),
  description: z.string().trim().min(1, 'description no puede estar vacío.'),
  duration: z.coerce.number().int().positive('duration debe ser mayor a 0.'),
  price: z.coerce.number().finite().nonnegative('price debe ser mayor o igual a 0.'),
  category: z.string().trim().min(1, 'category no puede estar vacío.'),
  available: z.boolean(),
};

export const createServiceSchema = z.object(serviceFields).strict();
export const updateServiceSchema = z.object(serviceFields).partial().strict();

export const serviceQuerySchema = z.object({
  category: z.string().trim().optional(),
  available: z.enum(['true', 'false']).optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  sortBy: z.enum(['id', 'name', 'duration', 'price', 'category', 'available']).default('id'),
  order: z.enum(['asc', 'desc']).default('asc'),
}).strict();
