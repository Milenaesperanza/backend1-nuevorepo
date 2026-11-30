import { z } from 'zod';

const bookingServiceSchema = z.object({
  service: z.string().trim().min(1, 'service es obligatorio.'),
  quantity: z.coerce.number().int().positive().default(1),
}).strict();

export const createBookingSchema = z.object({
  clientName: z.string().trim().min(1, 'clientName no puede estar vacío.'),
  clientEmail: z.string().trim().email('clientEmail debe ser un email válido.'),
  date: z.string().trim().min(1, 'date no puede estar vacío.'),
  time: z.string().trim().min(1, 'time no puede estar vacío.'),
  status: z.string().trim().min(1, 'status no puede estar vacío.'),
  services: z.array(bookingServiceSchema).default([]),
}).strict();

export const addServiceToBookingParamsSchema = z.object({
  bid: z.string().trim().min(1),
  sid: z.string().trim().min(1),
}).strict();
