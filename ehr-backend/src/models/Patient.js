const mongoose = require('mongoose');
const toJSONPlugin = require('./toJSONPlugin');

const patientSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female'] },
    bloodType: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
    doctors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    // additive (optional) profile fields - contract fields above are unchanged
    phone: { type: String, trim: true, maxlength: 30 },
    address: { type: String, trim: true, maxlength: 200 },
    height: { type: Number, min: 30, max: 260 },
    weight: { type: Number, min: 2, max: 500 },
    allergies: [{ type: String, trim: true, maxlength: 80 }],
    chronicConditions: [{ type: String, trim: true, maxlength: 80 }],
    medicalHistory: { type: String, trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

patientSchema.index({ doctors: 1 });
patientSchema.plugin(toJSONPlugin);

module.exports = mongoose.model('Patient', patientSchema);
