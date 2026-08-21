import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
  id: { type: String },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, default: '' },
  openingBalance: { type: Number, default: 0 },
  pendingAmount: { type: Number, default: 0 },
  loyaltyPoints: { type: Number, default: 0 },
  notes: { type: String, default: '' },
  birthday: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Customer', customerSchema);
