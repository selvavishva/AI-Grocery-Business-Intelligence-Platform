import mongoose from 'mongoose';

const purchaseSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true },
  date: { type: String, required: true },
  vendorId: { type: String, default: null },
  vendorName: { type: String, default: '' },
  items: { type: Array, default: [] },
  subtotal: { type: Number, default: 0 },
  gstAmount: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  grandTotal: { type: Number, default: 0 },
  paidAmount: { type: Number, default: 0 },
  balanceAmount: { type: Number, default: 0 },
  status: { type: String, default: 'Pending' }
}, { timestamps: true });

export default mongoose.model('Purchase', purchaseSchema);
