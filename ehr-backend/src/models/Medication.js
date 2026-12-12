const mongoose = require('mongoose');
const toJSONPlugin = require('./toJSONPlugin');

const medicationSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    dose: { type: String, required: true, trim: true, maxlength: 60 },
    frequency: { type: String, required: true, trim: true, maxlength: 80 },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
medicationSchema.index({ patient: 1, startDate: -1 });
medicationSchema.plugin(toJSONPlugin);
module.exports = mongoose.model('Medication', medicationSchema);
