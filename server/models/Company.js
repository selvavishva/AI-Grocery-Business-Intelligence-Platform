import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
  en: { type: String, required: true, unique: true },
  ta: { type: String, default: '' },
  count: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Company', companySchema);
