import express from 'express';
import { createBookingsController } from '../controllers/bookings.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { addServiceToBookingParamsSchema, createBookingSchema } from '../schemas/booking.schema.js';

export const createBookingsRouter = (bookingsService) => {
  const router = express.Router();
  const controller = createBookingsController(bookingsService);

  router.post('/', validate(createBookingSchema), controller.createBooking);
  router.get('/:bid', controller.getBookingById);
  router.post(
    '/:bid/services/:sid',
    validate(addServiceToBookingParamsSchema, 'params'),
    controller.addServiceToBooking
  );

  return router;
};
