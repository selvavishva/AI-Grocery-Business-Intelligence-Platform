import mongoose from 'mongoose';

const saleSchema = new mongoose.Schema({
  billNumber: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  customerId: { type: String, default: null },
  customerName: { type: String, default: '' },
  customerPhone: { type: String, default: '' },
  items: { type: Array, default: [] },
  subtotal: { type: Number, default: 0 },
  gstAmount: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  grandTotal: { type: Number, default: 0 },
  paidAmount: { type: Number, default: 0 },
  balanceAmount: { type: Number, default: 0 },
  paymentMode: { type: String, default: 'Cash' },
  paymentDetails: { type: Object, default: {} },
  status: { type: String, default: 'Paid' }
}, { timestamps: true });

export default mongoose.model('Sale', saleSchema);
