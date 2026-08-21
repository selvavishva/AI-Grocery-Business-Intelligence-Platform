import mongoose from 'mongoose';

const storeProfileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  tagline: { type: String, default: '' },
  address: { type: String, default: '' },
  phone: { type: String, default: '' },
  email: { type: String, default: '' },
  gstin: { type: String, default: '' },
  currency: { type: String, default: '₹' },
  language: { type: String, default: 'en' },
  receiptHeader: { type: String, default: '' },
  receiptFooter: { type: String, default: '' },
  thermalWidth: { type: String, default: '80mm' },
  enableLoyalty: { type: Boolean, default: true },
  loyaltyRate: { type: Number, default: 1 }
}, { timestamps: true });

export default mongoose.model('StoreProfile', storeProfileSchema);
