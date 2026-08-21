import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  id: { type: String },
  timestamp: { type: String, required: true },
  userName: { type: String, required: true },
  role: { type: String, required: true },
  action: { type: String, required: true },
  module: { type: String, required: true },
  details: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('AuditLog', auditLogSchema);
