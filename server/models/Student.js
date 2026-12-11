const createActorModel = require('./createActorModel');

module.exports = createActorModel('Student', 'students', {
  gradeLevel: { type: String, trim: true, default: '' },
  subjectsInterested: [{ type: String, trim: true }],
  learningMode: {
    type: String,
    enum: ['online', 'in-person', 'hybrid'],
    default: 'hybrid',
  },
  learningGoals: { type: String, trim: true, default: '' },
});
