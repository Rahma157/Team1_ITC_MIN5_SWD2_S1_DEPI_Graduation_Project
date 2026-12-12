const mongoose = require('mongoose');
const toJSONPlugin = require('./toJSONPlugin');

const noteSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);
noteSchema.index({ patient: 1, createdAt: -1 });
noteSchema.plugin(toJSONPlugin);
module.exports = mongoose.model('Note', noteSchema);
