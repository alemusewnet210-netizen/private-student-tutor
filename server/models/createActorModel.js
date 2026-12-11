const mongoose = require('mongoose');

const commonFields = {
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  phone: { type: String, trim: true, default: '' },
  city: { type: String, trim: true, default: '' },
  isVerified: { type: Boolean, default: false },
  status: { type: String, enum: ['active', 'pending', 'suspended'], default: 'active' },
};

module.exports = (modelName, collectionName, fields) => {
  const schema = new mongoose.Schema(
    { ...commonFields, ...fields },
    { timestamps: true, collection: collectionName }
  );
  return mongoose.model(modelName, schema);
};
