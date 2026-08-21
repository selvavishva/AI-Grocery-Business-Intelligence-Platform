import mongoose from 'mongoose';

const vendorSchema = new mongoose.Schema({
  id: { type: String },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, default: '' },
  gstin: { type: String, default: '' },
  openingBalance: { type: Number, default: 0 },
  outstandingBalance: { type: Number, default: 0 },
  notes: { type: String, default: '' },
  company: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Vendor', vendorSchema);
