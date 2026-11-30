import { BookingModel } from '../models/booking.model.js';

const toPlainBooking = (booking) => booking?.toObject?.() ?? booking;

export class BookingsMongoDao {
  async create(booking) {
    const createdBooking = await BookingModel.create(booking);
    return toPlainBooking(createdBooking);
  }

  async getById(id) {
    return BookingModel.findOne({ id }).populate('services.service').lean();
  }

  async update(id, booking) {
    return BookingModel.findOneAndUpdate({ id }, booking, {
      returnDocument: 'after',
      runValidators: true,
    }).populate('services.service').lean();
  }

  async getAll() {
    return BookingModel.find().lean();
  }
}
