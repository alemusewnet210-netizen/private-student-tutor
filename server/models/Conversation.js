const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    senderEmail: { type: String, required: true, lowercase: true },
    senderName: { type: String, required: true },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

const conversationSchema = new mongoose.Schema(
  {
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
    listingTitle: { type: String, required: true },
    providerEmail: { type: String, required: true, lowercase: true },
    providerName: { type: String, required: true },
    providerRole: { type: String, enum: ['tutor', 'center'], required: true },
    studentEmail: { type: String, required: true, lowercase: true },
    studentName: { type: String, required: true },
    messages: { type: [messageSchema], default: [] },
  },
  { timestamps: true }
);

conversationSchema.index({ listingId: 1, studentEmail: 1 }, { unique: true });

module.exports = mongoose.model('Conversation', conversationSchema);
