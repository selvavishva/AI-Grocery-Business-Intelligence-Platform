import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  date: { type: String, required: true },
  category: { type: String, required: true },
  title: { type: String, required: true },
  amount: { type: Number, default: 0 },
  paymentMode: { type: String, default: 'Cash' },
  remarks: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Expense', expenseSchema);
