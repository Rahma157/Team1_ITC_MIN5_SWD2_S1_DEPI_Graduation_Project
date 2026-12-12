const mongoose = require('mongoose');
const toJSONPlugin = require('./toJSONPlugin');

// A message between a patient and ONE of his doctors. A "conversation" is just (patient, doctor).
const messageSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sender: { type: String, enum: ['patient', 'doctor'], required: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    readAt: { type: Date }, // set when the OTHER side opened the conversation
  },
  { timestamps: true }
);
messageSchema.index({ patient: 1, doctor: 1, createdAt: -1 });
messageSchema.index({ doctor: 1, sender: 1, readAt: 1 });
messageSchema.plugin(toJSONPlugin);
module.exports = mongoose.model('Message', messageSchema);
