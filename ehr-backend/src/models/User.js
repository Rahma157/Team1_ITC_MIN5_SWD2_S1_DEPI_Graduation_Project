const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const env = require('../config/env');
const toJSONPlugin = require('./toJSONPlugin');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 8, select: false }, // hashed, never returned
    role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
    isActive: { type: Boolean, default: true },
    phone: { type: String, trim: true, maxlength: 30 },
    specialty: { type: String, trim: true, maxlength: 80 },
    passwordChangedAt: { type: Date, select: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

userSchema.plugin(toJSONPlugin);
userSchema.set('toJSON', {
  versionKey: false,
  transform(doc, ret) {
    ret.id = String(ret._id);
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    delete ret.passwordChangedAt;
    return ret;
  },
});

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, env.bcryptRounds);
  next();
});

userSchema.methods.correctPassword = function correctPassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// True if the password was changed after the token was issued (iat in seconds).
userSchema.methods.changedPasswordAfter = function changedPasswordAfter(iat) {
  if (!this.passwordChangedAt) return false;
  return Math.floor(this.passwordChangedAt.getTime() / 1000) > iat;
};

module.exports = mongoose.model('User', userSchema);
