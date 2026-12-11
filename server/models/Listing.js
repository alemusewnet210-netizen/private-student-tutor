const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    ownerEmail: { type: String, required: true, lowercase: true, trim: true },
    providerName: { type: String, required: true, trim: true },
    providerType: { type: String, enum: ['tutor', 'center'], required: true },
    title: { type: String, required: true, trim: true },
    subjects: [{ type: String, trim: true }],
    mode: { type: String, enum: ['online', 'in-person', 'hybrid'], default: 'hybrid' },
    city: { type: String, default: 'Addis Ababa' },
    price: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 4.8 },
    seatsTotal: { type: Number, default: 1, min: 1 },
    seatsAvailable: { type: Number, default: 1, min: 0 },
    kycStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Listing', listingSchema);