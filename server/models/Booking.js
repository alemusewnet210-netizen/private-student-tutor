const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    listingTitle: { type: String, required: true },
    providerName: { type: String, required: true },
    providerEmail: { type: String, required: true, lowercase: true },
    studentName: { type: String, required: true },
    studentEmail: { type: String, required: true, lowercase: true },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'completed', 'cancelled'],
      default: 'pending',
    },
    escrowStatus: {
      type: String,
      enum: ['held', 'released', 'refunded', 'disputed'],
      default: 'held',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);