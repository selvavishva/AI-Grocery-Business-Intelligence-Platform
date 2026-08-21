import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Models
import Product from './models/Product.js';
import Customer from './models/Customer.js';
import Vendor from './models/Vendor.js';
import Sale from './models/Sale.js';
import Purchase from './models/Purchase.js';
import Expense from './models/Expense.js';
import Task from './models/Task.js';
import Bill from './models/Bill.js';
import AuditLog from './models/AuditLog.js';
import Company from './models/Company.js';
import StoreProfile from './models/StoreProfile.js';

// Seed Data
import {
  initialProducts,
  initialCustomers,
  initialVendors,
  initialSales,
  initialPurchases,
  initialExpenses,
  initialUploadedBills
} from './seedData.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/storeledger';

// Express Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure upload folder exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Serve uploads static assets
app.use('/uploads', express.static(uploadDir));

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `invoice_${Date.now()}${ext}`);
  }
});
const upload = multer({ storage });

// File Upload REST endpoint
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file attached' });
  }
  const fileUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
  res.json({ fileUrl });
});

// Database Seeding Routine
const seedDatabase = async () => {
  try {
    const prodCount = await Product.countDocuments();
    if (prodCount === 0) {
      console.log('[MongoDB Server] Seeding initial collections...');
      
      await Product.insertMany(initialProducts);
      await Customer.insertMany(initialCustomers);
      await Vendor.insertMany(initialVendors);
      await Sale.insertMany(initialSales);
      await Purchase.insertMany(initialPurchases);
      await Expense.insertMany(initialExpenses);
      await Bill.insertMany(initialUploadedBills);

      const defaultTasks = [
        { text: 'Collect credit payment from Suresh Kumar', completed: false, date: new Date().toISOString().split('T')[0] },
        { text: 'Pay outstanding balance to Madurai Wholesale Rice Mill', completed: false, date: new Date().toISOString().split('T')[0] }
      ];
      await Task.insertMany(defaultTasks);

      console.log('[MongoDB Server] Database seeded successfully!');
    }

    const companyCount = await Company.countDocuments();
    if (companyCount === 0) {
      console.log('[MongoDB Server] Seeding default FMCG companies...');
      const defaultCompanies = [
        { en: "Hindustan Unilever (HUL)", ta: "இந்துஸ்தான் யூனிலீவர்", count: 0 },
        { en: "ITC", ta: "ஐடிசி", count: 0 },
        { en: "Nestlé India", ta: "நெஸ்லே இந்தியா", count: 0 },
        { en: "Britannia", ta: "பிரித்தானியா", count: 0 },
        { en: "Parle", ta: "பார்லே", count: 0 },
        { en: "Aachi", ta: "ஆச்சி", count: 0 },
        { en: "MTR", ta: "எம்டிஆர்", count: 0 },
        { en: "GRB", ta: "ஜிஆர்பி", count: 0 },
        { en: "Tata Consumer Products", ta: "டாடா கன்ஸ்யூமர்", count: 0 },
        { en: "Amul", ta: "அமுல்", count: 0 },
        { en: "Aavin", ta: "ஆவின்", count: 0 },
        { en: "CavinKare", ta: "கவின்கேர்", count: 0 },
        { en: "Dabur", ta: "டாபர்", count: 0 },
        { en: "Patanjali", ta: "பதஞ்சலி", count: 0 },
        { en: "Colgate-Palmolive", ta: "கோல்கேட்", count: 0 },
        { en: "PepsiCo", ta: "பெப்சிகோ", count: 0 },
        { en: "Coca-Cola", ta: "கோகோ கோலா", count: 0 },
        { en: "Nandini", ta: "நந்தினி", count: 0 },
        { en: "Sunfeast", ta: "சன்ஃபீஸ்ட்", count: 0 },
        { en: "Bingo", ta: "பிங்கோ", count: 0 },
        { en: "Bru", ta: "புரூ", count: 0 },
        { en: "Others", ta: "மற்றவை", count: 0 }
      ];
      await Company.insertMany(defaultCompanies);
      console.log('[MongoDB Server] FMCG companies seeded successfully!');
    }

    const profileCount = await StoreProfile.countDocuments();
    if (profileCount === 0) {
      console.log('[MongoDB Server] Seeding default store profile...');
      const defaultProfile = {
        name: "Selvam Store",
        tagline: "Quality Fresh Groceries, Wholesale & Retail Provisions",
        address: "No. 12, Main Bazaar Road, Near Town Bus Stand, Madurai, Tamil Nadu - 625001",
        phone: "+91 98421 54321",
        email: "contact@selvamstore.com",
        gstin: "33AAAFS1234F1Z5",
        currency: "₹",
        language: "en",
        receiptHeader: "SELVAM STORE",
        receiptFooter: "Thank you for shopping at Selvam Store! Visit again.",
        thermalWidth: "80mm",
        enableLoyalty: true,
        loyaltyRate: 1
      };
      await StoreProfile.create(defaultProfile);
      console.log('[MongoDB Server] Store profile seeded successfully!');
    }
  } catch (err) {
    console.error('[MongoDB Server] Seeding failed:', err);
  }
};

// MongoDB Mongoose Connection
mongoose.set('bufferCommands', false);
mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 2000
})
  .then(() => {
    console.log(`[MongoDB Server] Connected successfully to MongoDB at ${MONGODB_URI}`);
    seedDatabase();
  })
  .catch(err => {
    console.error('[MongoDB Server] Connection failed:', err);
  });

// ==========================================
// REST CRUD ROUTES
// ==========================================

// PRODUCTS
const LOCAL_PRODUCTS_FILE = path.join(__dirname, '..', 'products.json');

const readLocalProducts = () => {
  try {
    if (fs.existsSync(LOCAL_PRODUCTS_FILE)) {
      const data = fs.readFileSync(LOCAL_PRODUCTS_FILE, 'utf8');
      return JSON.parse(data || '[]');
    }
  } catch (err) {
    console.error('Error reading local products:', err);
  }
  return [];
};

const writeLocalProducts = (products) => {
  fs.writeFileSync(LOCAL_PRODUCTS_FILE, JSON.stringify(products, null, 2), 'utf8');
};

app.get('/api/products', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const items = await Product.find().sort({ createdAt: -1 });
      res.json(items);
    } else {
      console.warn('[Server] MongoDB offline. Reading from local JSON file.');
      const items = readLocalProducts();
      res.json(items);
    }
  } catch (err) {
    try {
      const items = readLocalProducts();
      res.json(items);
    } catch (fallbackErr) {
      res.status(500).json({ error: 'Database connection failed.' });
    }
  }
});

app.post('/api/products', async (req, res) => {
  const { name, category, brand, sku, purchasePrice, sellingPrice, currentStock, unit, supplier, mrp, expiryDate } = req.body;
  
  // Field Validations
  if (!name) return res.status(400).json({ error: "Product name is required." });
  if (!category) return res.status(400).json({ error: "Category is required." });
  if (!brand) return res.status(400).json({ error: "Brand is required." });
  if (!sku) return res.status(400).json({ error: "SKU is required." });
  if (purchasePrice === undefined || purchasePrice === '') return res.status(400).json({ error: "Purchase price is required." });
  if (sellingPrice === undefined || sellingPrice === '') return res.status(400).json({ error: "Selling price is required." });
  if (currentStock === undefined || currentStock === '') return res.status(400).json({ error: "Current stock is required." });
  if (!unit) return res.status(400).json({ error: "Unit is required." });
  if (!supplier) return res.status(400).json({ error: "Supplier is required." });

  try {
    if (mongoose.connection.readyState === 1) {
      const newItem = new Product({
        name, category, brand, sku,
        purchasePrice: Number(purchasePrice),
        sellingPrice: Number(sellingPrice),
        mrp: mrp ? Number(mrp) : undefined,
        currentStock: Number(currentStock),
        unit, supplier, expiryDate
      });
      await newItem.save();
      res.json(newItem);
    } else {
      console.warn('[Server] MongoDB offline. Saving product to local JSON file.');
      const items = readLocalProducts();
      const newItem = {
        _id: 'local_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        name, category, brand, sku,
        purchasePrice: Number(purchasePrice),
        sellingPrice: Number(sellingPrice),
        mrp: mrp ? Number(mrp) : undefined,
        currentStock: Number(currentStock),
        unit, supplier, expiryDate,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      items.unshift(newItem);
      writeLocalProducts(items);
      res.json(newItem);
    }
  } catch (err) {
    res.status(500).json({ error: "Database connection failed." });
  }
});

app.put('/api/products/:id', async (req, res) => {
  const { name, category, brand, sku, purchasePrice, sellingPrice, currentStock, unit, supplier, mrp, expiryDate } = req.body;
  
  // Field Validations
  if (!name) return res.status(400).json({ error: "Product name is required." });
  if (!category) return res.status(400).json({ error: "Category is required." });
  if (!brand) return res.status(400).json({ error: "Brand is required." });
  if (!sku) return res.status(400).json({ error: "SKU is required." });
  if (purchasePrice === undefined || purchasePrice === '') return res.status(400).json({ error: "Purchase price is required." });
  if (sellingPrice === undefined || sellingPrice === '') return res.status(400).json({ error: "Selling price is required." });
  if (currentStock === undefined || currentStock === '') return res.status(400).json({ error: "Current stock is required." });
  if (!unit) return res.status(400).json({ error: "Unit is required." });
  if (!supplier) return res.status(400).json({ error: "Supplier is required." });

  try {
    if (mongoose.connection.readyState === 1 && !req.params.id.startsWith('local_')) {
      const updated = await Product.findByIdAndUpdate(req.params.id, {
        name, category, brand, sku,
        purchasePrice: Number(purchasePrice),
        sellingPrice: Number(sellingPrice),
        mrp: mrp ? Number(mrp) : undefined,
        currentStock: Number(currentStock),
        unit, supplier, expiryDate
      }, { new: true });
      res.json(updated);
    } else {
      console.warn('[Server] Updating product in local JSON file.');
      const items = readLocalProducts();
      const idx = items.findIndex(p => p._id === req.params.id || p.id === req.params.id);
      if (idx !== -1) {
        items[idx] = {
          ...items[idx],
          name, category, brand, sku,
          purchasePrice: Number(purchasePrice),
          sellingPrice: Number(sellingPrice),
          mrp: mrp ? Number(mrp) : undefined,
          currentStock: Number(currentStock),
          unit, supplier, expiryDate,
          updatedAt: new Date().toISOString()
        };
        writeLocalProducts(items);
        res.json(items[idx]);
      } else {
        res.status(404).json({ error: 'Product not found.' });
      }
    }
  } catch (err) {
    res.status(500).json({ error: "Database connection failed." });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1 && !req.params.id.startsWith('local_')) {
      await Product.findByIdAndDelete(req.params.id);
      res.json({ success: true });
    } else {
      console.warn('[Server] Deleting product from local JSON file.');
      const items = readLocalProducts();
      const filtered = items.filter(p => p._id !== req.params.id && p.id !== req.params.id);
      writeLocalProducts(filtered);
      res.json({ success: true });
    }
  } catch (err) {
    res.status(500).json({ error: "Database connection failed." });
  }
});

// CUSTOMERS
app.get('/api/customers', async (req, res) => {
  try {
    const items = await Customer.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/customers', async (req, res) => {
  try {
    const newItem = new Customer(req.body);
    await newItem.save();
    res.json(newItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/customers/:id', async (req, res) => {
  try {
    const updated = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/customers/:id', async (req, res) => {
  try {
    await Customer.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// VENDORS
app.get('/api/vendors', async (req, res) => {
  try {
    const items = await Vendor.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/vendors', async (req, res) => {
  try {
    const newItem = new Vendor(req.body);
    await newItem.save();
    res.json(newItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/vendors/:id', async (req, res) => {
  try {
    const updated = await Vendor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/vendors/:id', async (req, res) => {
  try {
    await Vendor.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SALES
app.get('/api/sales', async (req, res) => {
  try {
    const items = await Sale.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/sales', async (req, res) => {
  try {
    const newSale = new Sale(req.body);
    await newSale.save();
    res.json(newSale);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PURCHASES
app.get('/api/purchases', async (req, res) => {
  try {
    const items = await Purchase.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/purchases', async (req, res) => {
  try {
    const newPur = new Purchase(req.body);
    await newPur.save();
    res.json(newPur);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// EXPENSES
app.get('/api/expenses', async (req, res) => {
  try {
    const items = await Expense.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/expenses', async (req, res) => {
  try {
    const newExp = new Expense(req.body);
    await newExp.save();
    res.json(newExp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// TASKS
app.get('/api/tasks', async (req, res) => {
  try {
    const items = await Task.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tasks', async (req, res) => {
  try {
    const newTask = new Task(req.body);
    await newTask.save();
    res.json(newTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/tasks/:id', async (req, res) => {
  try {
    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// BILLS
app.get('/api/bills', async (req, res) => {
  try {
    const items = await Bill.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/bills', async (req, res) => {
  try {
    const newBill = new Bill(req.body);
    await newBill.save();
    res.json(newBill);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/bills/:id', async (req, res) => {
  try {
    // Note: client side sometimes passes bill custom id (e.g. bill_1), find by id field
    const updated = await Bill.findOneAndUpdate({ id: req.params.id }, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// AUDIT LOGS
app.get('/api/audit-logs', async (req, res) => {
  try {
    const items = await AuditLog.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/audit-logs', async (req, res) => {
  try {
    const newLog = new AuditLog(req.body);
    await newLog.save();
    res.json(newLog);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ARCHIVING SETTINGS
app.post('/api/settings/archive', async (req, res) => {
  try {
    // Dummy archiving controller mock
    res.json({ success: true, count: 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// COMPANIES
app.get('/api/companies', async (req, res) => {
  try {
    const items = await Company.find().sort({ count: -1, en: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/companies', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Company name is required' });
    }
    let comp = await Company.findOne({
      $or: [
        { en: { $regex: new RegExp('^' + name.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '$', 'i') } },
        { ta: { $regex: new RegExp('^' + name.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '$', 'i') } }
      ]
    });
    if (comp) {
      comp.count = (comp.count || 0) + 1;
      await comp.save();
    } else {
      comp = new Company({
        en: name,
        ta: '',
        count: 1
      });
      await comp.save();
    }
    res.json(comp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SETTINGS (STORE PROFILE)
app.get('/api/settings', async (req, res) => {
  try {
    const profile = await StoreProfile.findOne();
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/settings', async (req, res) => {
  try {
    let profile = await StoreProfile.findOne();
    if (profile) {
      Object.assign(profile, req.body);
      await profile.save();
    } else {
      profile = new StoreProfile(req.body);
      await profile.save();
    }
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`[Express Backend] Server listening on port ${PORT}...`);
});
