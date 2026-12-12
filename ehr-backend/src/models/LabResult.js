const mongoose = require('mongoose');
const toJSONPlugin = require('./toJSONPlugin');

const labResultSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    testName: { type: String, required: true, trim: true, maxlength: 120 },
    value: { type: Number, required: true },
    unit: { type: String, trim: true, maxlength: 30, default: '' },
    referenceMin: { type: Number, required: true },
    referenceMax: { type: Number, required: true },
    status: { type: String, enum: ['normal', 'high', 'low'] }, // computed in the backend ONLY
    date: { type: Date, default: Date.now },
    orderedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

labResultSchema.statics.computeStatus = (value, min, max) => (value < min ? 'low' : value > max ? 'high' : 'normal');

// value < referenceMin = low | value > referenceMax = high | otherwise normal
labResultSchema.pre('validate', function setStatus(next) {
  if (this.referenceMin > this.referenceMax) this.invalidate('referenceMin', 'referenceMin cannot be greater than referenceMax');
  this.status = this.constructor.computeStatus(this.value, this.referenceMin, this.referenceMax);
  next();
});

labResultSchema.index({ patient: 1, date: -1 });
labResultSchema.plugin(toJSONPlugin);
module.exports = mongoose.model('LabResult', labResultSchema);
