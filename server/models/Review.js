const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    providerEmail: { type: String, required: true, lowercase: true },
    providerName: { type: String, required: true },
    studentEmail: { type: String, required: true, lowercase: true },
    studentName: { type: String, required: true },
    listingTitle: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: true, trim: true, maxlength: 1500 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
