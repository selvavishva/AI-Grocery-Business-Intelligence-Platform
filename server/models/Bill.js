import mongoose from 'mongoose';

const billSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, required: true },
  partyId: { type: String, required: true },
  partyName: { type: String, required: true },
  image: { type: String, required: true },
  grandTotal: { type: Number, default: 0 },
  paidAmount: { type: Number, default: 0 },
  balanceAmount: { type: Number, default: 0 },
  company: { type: String, default: '' },
  status: { type: String, default: 'Pending' },
  uploadDate: { type: String, required: true },
  invoiceNumber: { type: String },
  billNumber: { type: String },
  invoiceDate: { type: String },
  billDate: { type: String },
  dueDate: { type: String },
  collectionDate: { type: String },
  phone: { type: String, default: '' },
  items: { type: Array, default: [] }
}, { timestamps: true });

export default mongoose.model('Bill', billSchema);
