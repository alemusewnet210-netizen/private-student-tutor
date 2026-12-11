const createActorModel = require('./createActorModel');

module.exports = createActorModel('Tutor', 'tutors', {
  bio: { type: String, trim: true, default: '' },
  subjects: [{ type: String, trim: true }],
  qualifications: [{ type: String, trim: true }],
  experienceYears: { type: Number, min: 0, default: 0 },
  hourlyRate: { type: Number, min: 0, default: 0 },
  learningModes: [{ type: String, enum: ['online', 'in-person', 'hybrid'] }],
  availability: [{ type: String, trim: true }],
  rating: { type: Number, min: 0, max: 5, default: 0 },
});
