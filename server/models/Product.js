import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  brand: { type: String, default: '' },
  sku: { type: String, default: '' },
  currentStock: { type: Number, default: 0 },
  purchasePrice: { type: Number, default: 0 },
  sellingPrice: { type: Number, default: 0 },
  mrp: { type: Number, default: 0 },
  minimumStock: { type: Number, default: 5 },
  expiryDate: { type: String, default: '' },
  supplier: { type: String, default: '' },
  unit: { type: String, default: 'Pcs' }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
