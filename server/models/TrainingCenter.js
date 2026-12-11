const mongoose = require('mongoose');
const createActorModel = require('./createActorModel');

const programSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    fee: { type: Number, required: true, min: 0 },
    capacity: { type: Number, min: 1, default: 20 },
    enrolled: { type: Number, min: 0, default: 0 },
  },
  { _id: true }
);

module.exports = createActorModel('TrainingCenter', 'train centers', {
  address: { type: String, trim: true, default: '' },
  description: { type: String, trim: true, default: '' },
  accreditation: { type: String, trim: true, default: '' },
  programs: [programSchema],
  instructors: [{ type: String, trim: true }],
  rating: { type: Number, min: 0, max: 5, default: 0 },
});
