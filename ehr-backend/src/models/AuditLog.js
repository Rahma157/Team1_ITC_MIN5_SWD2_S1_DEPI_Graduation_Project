const mongoose = require('mongoose');
const toJSONPlugin = require('./toJSONPlugin');

const auditLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, enum: ['READ', 'CREATE', 'UPDATE', 'DELETE'], required: true },
    resource: { type: String, required: true }, // Patient | LabResult | Medication | Appointment | Note | User
    resourceId: { type: String },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
    ip: { type: String },
    statusCode: { type: Number }, // additive field: lets the admin see denied attempts (403)
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ patient: 1, createdAt: -1 });
auditLogSchema.plugin(toJSONPlugin);

module.exports = mongoose.model('AuditLog', auditLogSchema);
