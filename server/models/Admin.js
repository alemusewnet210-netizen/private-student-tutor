const createActorModel = require('./createActorModel');

module.exports = createActorModel('Admin', 'admins', {
  accessLevel: {
    type: String,
    enum: ['support', 'operations', 'superadmin'],
    default: 'operations',
  },
});
