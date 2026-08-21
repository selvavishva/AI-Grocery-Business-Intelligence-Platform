import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { initialStoreProfile, initialCategories } from '../data/seedData';
import { translations } from '../utils/i18n';

const StoreContext = createContext();
const API_BASE = 'http://localhost:5000/api';

// Date filtering utility helper
export const filterByDateRange = (items, range, customStart = '', customEnd = '') => {
  const now = new Date();
  
  const getStartOfDay = (d) => {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  };
  
  const todayStart = getStartOfDay(now);
  
  return items.filter(item => {
    if (!item.date) return false;
    
    const itemDate = new Date(item.date);
    const itemDay = getStartOfDay(itemDate);

    switch (range) {
      case 'Today': {
        const todayStr = now.toISOString().split('T')[0];
        return item.date.startsWith(todayStr);
      }
      case 'Yesterday': {
        const yesterday = new Date(todayStart);
        yesterday.setDate(yesterday.getDate() - 1);
        return itemDay.getTime() === yesterday.getTime();
      }
      case 'This Week': {
        const diff = now.getDate() - now.getDay();
        const startOfWeek = new Date(todayStart);
        startOfWeek.setDate(diff);
        return itemDay >= startOfWeek && itemDay <= todayStart;
      }
      case 'This Month': {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        return itemDay >= startOfMonth && itemDay <= todayStart;
      }
      case 'Last Month': {
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        return itemDay >= startOfLastMonth && itemDay <= endOfLastMonth;
      }
      case 'Last 3 Months': {
        const start3 = new Date(now.getFullYear(), now.getMonth() - 3, 1);
        return itemDay >= start3 && itemDay <= todayStart;
      }
      case 'Last 6 Months': {
        const start6 = new Date(now.getFullYear(), now.getMonth() - 6, 1);
        return itemDay >= start6 && itemDay <= todayStart;
      }
      case 'Custom':
      case 'Custom Date Range': {
        if (!customStart) return true;
        const start = new Date(customStart);
        const end = customEnd ? new Date(customEnd) : new Date();
        return itemDay >= getStartOfDay(start) && itemDay <= getStartOfDay(end);
      }
      default:
        return true;
    }
  });
};

export const StoreProvider = ({ children }) => {
  // 1. Language & Theme State
  const [language, setLanguage] = useState(() => localStorage.getItem('sl_lang') || 'en');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('sl_dark') === 'true');

  useEffect(() => {
    localStorage.setItem('sl_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('sl_dark', darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const t = (key) => translations[language]?.[key] || translations['en']?.[key] || key;

  // 2. Core Business Entities (States synchronized with Mongoose REST Backend APIs)
  const [dbLoading, setDbLoading] = useState(true);
  const [storeProfile, setStoreProfileState] = useState(() => {
    const saved = localStorage.getItem('sl_store_profile');
    return saved ? JSON.parse(saved) : initialStoreProfile;
  });

  const setStoreProfile = async (updater) => {
    let resolvedProfile;
    setStoreProfileState(prev => {
      resolvedProfile = typeof updater === 'function' ? updater(prev) : updater;
      localStorage.setItem('sl_store_profile', JSON.stringify(resolvedProfile));
      return resolvedProfile;
    });
    setTimeout(async () => {
      try {
        await axios.post(`${API_BASE}/settings`, resolvedProfile);
      } catch (err) {
        console.error('Failed to save store profile to backend:', err);
      }
    }, 0);
  };

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(initialCategories);
  const [customers, setCustomers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [uploadedBills, setUploadedBills] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  const [cashBook, setCashBook] = useState(() => {
    const saved = localStorage.getItem('sl_cashbook');
    return saved ? JSON.parse(saved) : [
      { id: 'cb_1', date: '2026-07-20', description: 'Opening Cash Balance', type: 'IN', amount: 8500, mode: 'Cash' },
      { id: 'cb_2', date: '2026-07-20', description: 'Counter Sales Collection', type: 'IN', amount: 579, mode: 'Cash' },
      { id: 'cb_3', date: '2026-07-20', description: 'Freight Expense Payment', type: 'OUT', amount: 850, mode: 'Cash' }
    ];
  });

  const [bankBook, setBankBook] = useState(() => {
    const saved = localStorage.getItem('sl_bankbook');
    return saved ? JSON.parse(saved) : [
      { id: 'bb_1', date: '2026-07-20', description: 'Opening Bank Balance (HDFC)', type: 'IN', amount: 45000, mode: 'Bank' },
      { id: 'bb_2', date: '2026-07-20', description: 'UPI Sales Collection INV-1001', type: 'IN', amount: 600, mode: 'UPI' },
      { id: 'bb_3', date: '2026-07-20', description: 'Electricity Bill Payment', type: 'OUT', amount: 3450, mode: 'Net Banking' }
    ];
  });

  const [apiKey, setApiKey] = useState(() => localStorage.getItem('sl_openai_key') || '');
  const [actionStatus, setActionStatus] = useState(null);

  // Sync state from backend
  const refreshLocalStates = async () => {
    try {
      const [prods, custs, vends, sls, purs, exps, tsks, bls, logs, comps, settingsRes] = await Promise.all([
        axios.get(`${API_BASE}/products`),
        axios.get(`${API_BASE}/customers`),
        axios.get(`${API_BASE}/vendors`),
        axios.get(`${API_BASE}/sales`),
        axios.get(`${API_BASE}/purchases`),
        axios.get(`${API_BASE}/expenses`),
        axios.get(`${API_BASE}/tasks`),
        axios.get(`${API_BASE}/bills`),
        axios.get(`${API_BASE}/audit-logs`),
        axios.get(`${API_BASE}/companies`).catch(() => null),
        axios.get(`${API_BASE}/settings`).catch(() => null)
      ]);
      setProducts(prods.data);
      setCustomers(custs.data);
      setVendors(vends.data);
      setSales(sls.data);
      setPurchases(purs.data);
      setExpenses(exps.data);
      setTasks(tsks.data);
      setUploadedBills(bls.data);
      setAuditLogs(logs.data);
      if (comps && comps.data) {
        setFmcgCompanies(comps.data);
        localStorage.setItem('sl_fmcg_companies', JSON.stringify(comps.data));
      }
      if (settingsRes && settingsRes.data) {
        setStoreProfileState(settingsRes.data);
        localStorage.setItem('sl_store_profile', JSON.stringify(settingsRes.data));
      }
    } catch (err) {
      console.error('Failed to load collections from API:', err);
    }
  };

  // Connection Daemon
  useEffect(() => {
    const initDatabase = async () => {
      try {
        await refreshLocalStates();
      } catch (err) {
        console.error('Failed to connect to backend MongoDB API:', err);
      } finally {
        setDbLoading(false);
      }
    };
    initDatabase();
  }, []);

  // Auxiliary storage syncs
  useEffect(() => localStorage.setItem('sl_store_profile', JSON.stringify(storeProfile)), [storeProfile]);
  useEffect(() => localStorage.setItem('sl_cashbook', JSON.stringify(cashBook)), [cashBook]);
  useEffect(() => localStorage.setItem('sl_bankbook', JSON.stringify(bankBook)), [bankBook]);
  useEffect(() => localStorage.setItem('sl_openai_key', apiKey), [apiKey]);

  // Helper Audit Logger REST post
  const addAuditLog = async (userName, role, action, module, details) => {
    const newLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      userName,
      role,
      action,
      module,
      details
    };
    try {
      await axios.post(`${API_BASE}/audit-logs`, newLog);
      // Fetch updated logs
      const response = await axios.get(`${API_BASE}/audit-logs`);
      setAuditLogs(response.data);
    } catch (err) {
      console.error('Failed to log audit details on server:', err);
    }
  };

  // Unified Status Wrapper with retry hooks
  const runWithStatus = async ({ loadingMsg, loadingMsgTa, successTitle, successTitleTa, successDesc, successDescTa, details, actions, operation }) => {
    setActionStatus({ 
      type: 'loading', 
      message: language === 'ta' ? (loadingMsgTa || 'செயலாக்குகிறது...') : loadingMsg 
    });
    
    // Simulate latency
    await new Promise(resolve => setTimeout(resolve, 500));
    
    try {
      const result = await operation();
      
      setActionStatus({
        type: 'success',
        title: language === 'ta' ? (successTitleTa || 'செயல்பாடு வெற்றிகரமாக முடிந்தது!') : successTitle,
        description: language === 'ta' ? (successDescTa || 'விவரங்கள் கணினியில் பதியப்பட்டது.') : successDesc,
        details,
        actions: actions.map(act => ({
          ...act,
          label: language === 'ta' && act.labelTa ? act.labelTa : act.label
        }))
      });
      
      return result;
    } catch (err) {
      console.error(err);
      setActionStatus({
        type: 'error',
        title: language === 'ta' ? 'சேமிக்க முடியவில்லை' : 'Unable to Save',
        message: language === 'ta'
          ? 'இணைய இணைப்பு துண்டிக்கப்பட்டதால் சேமிக்க முடியவில்லை. உங்கள் இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.'
          : 'Unable to save the purchase because the internet connection was interrupted. Please check your connection and try again.',
        retryCallback: () => runWithStatus({ loadingMsg, loadingMsgTa, successTitle, successTitleTa, successDesc, successDescTa, details, actions, operation })
      });
    }
  };

  // Product Operations
  const addProduct = async (prodData, currentUser) => {
    const newProd = {
      name: prodData.name,
      category: prodData.category,
      brand: prodData.brand || '',
      sku: prodData.sku || `PROD-${Date.now().toString().slice(-6)}`,
      currentStock: Number(prodData.currentStock || 0),
      purchasePrice: Number(prodData.purchasePrice || 0),
      sellingPrice: Number(prodData.sellingPrice || 0),
      mrp: Number(prodData.mrp || 0),
      minimumStock: Number(prodData.minimumStock || 5),
      expiryDate: prodData.expiryDate || '',
      supplier: prodData.supplier || '',
      unit: prodData.unit || 'Pcs'
    };
    
    const saved = await axios.post(`${API_BASE}/products`, newProd);
    await refreshLocalStates();
    addAuditLog(currentUser?.name || 'User', currentUser?.role || 'Staff', `Added product: ${newProd.name}`, 'Inventory', `SKU: ${newProd.sku}, Price: ₹${newProd.sellingPrice}`);
    return saved.data;
  };

  const updateProduct = async (id, updatedData, currentUser) => {
    await axios.put(`${API_BASE}/products/${id}`, updatedData);
    await refreshLocalStates();
    addAuditLog(currentUser?.name || 'User', currentUser?.role || 'Staff', `Updated product: ${updatedData.name || id}`, 'Inventory', `ID: ${id}`);
  };

  const deleteProduct = async (id, currentUser) => {
    const prod = products.find(p => p._id === id);
    await axios.delete(`${API_BASE}/products/${id}`);
    await refreshLocalStates();
    addAuditLog(currentUser?.name || 'User', currentUser?.role || 'Staff', `Deleted product: ${prod?.name}`, 'Inventory', `ID: ${id}`);
  };

  const adjustStock = async (productId, qtyDelta, reason, currentUser) => {
    const p = products.find(prod => prod._id === productId);
    if (p) {
      const updated = Math.max(0, p.currentStock + qtyDelta);
      await axios.put(`${API_BASE}/products/${productId}`, { currentStock: updated });
      await refreshLocalStates();
      addAuditLog(currentUser?.name || 'User', currentUser?.role || 'Staff', `Adjusted stock for ${p.name}`, 'Inventory', `Delta: ${qtyDelta}, Reason: ${reason}`);
    }
  };

  // Sales & Invoice Operations
  const addSaleInvoice = async (saleData, currentUser) => {
    const billNum = saleData.billNumber || `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return runWithStatus({
      loadingMsg: 'Saving Sales Invoice...',
      loadingMsgTa: 'விற்பனை பில் சேமிக்கப்படுகிறது...',
      successTitle: 'Sale Recorded Successfully',
      successTitleTa: 'விற்பனை பில் பதியப்பட்டது',
      successDesc: 'Counter sales register has been updated.',
      successDescTa: 'கடையின் விற்பனை கணக்கு விவரங்கள் புதுப்பிக்கப்பட்டன.',
      details: {
        'Customer (வாடிக்கையாளர்)': saleData.customerName || 'Walk-in Customer',
        'Bill Number (பில் எண்)': billNum,
        'Total Amount (தொகை)': `₹${saleData.grandTotal.toLocaleString()}`,
        'Payment Mode (வகை)': saleData.paymentMode,
        'Saved Time (நேரம்)': currentTime
      },
      actions: [
        { label: 'View Sales Register', labelTa: 'விற்பனை பதிவேடு', path: '/sales' },
        { label: 'Add Another Sale', labelTa: 'புதிய விற்பனை', action: 'reset' },
        { label: 'Go to Dashboard', labelTa: 'முகப்பு', path: '/' }
      ],
      operation: async () => {
        const newSale = {
          billNumber: billNum,
          date: saleData.date || new Date().toISOString().split('T')[0],
          time: currentTime,
          ...saleData
        };

        const saved = await axios.post(`${API_BASE}/sales`, newSale);

        // Deduct Product Stock Counts
        for (const item of newSale.items) {
          const prod = products.find(p => p._id === item.productId || p.sku === item.sku);
          if (prod) {
            await axios.put(`${API_BASE}/products/${prod._id}`, {
              currentStock: Math.max(0, prod.currentStock - item.qty)
            });
          }
        }

        // Update Customer Pending Dues & Loyalty Points if customer selected
        if (newSale.customerId) {
          const cust = customers.find(c => c._id === newSale.customerId || c.id === newSale.customerId);
          if (cust) {
            const pointsEarned = Math.floor(newSale.grandTotal / 100);
            await axios.put(`${API_BASE}/customers/${cust._id}`, {
              pendingAmount: (cust.pendingAmount || 0) + (newSale.balanceAmount || 0),
              loyaltyPoints: (cust.loyaltyPoints || 0) + pointsEarned
            });
          }
        }

        // Register in Cash or Bank Book local logs
        if (newSale.paymentMode === 'Cash') {
          setCashBook(prev => [{
            id: `cb_${Date.now()}`,
            date: newSale.date,
            description: `Sale ${newSale.billNumber} (${newSale.customerName || 'Walk-in'})`,
            type: 'IN',
            amount: newSale.paidAmount,
            mode: 'Cash'
          }, ...prev]);
        } else {
          setBankBook(prev => [{
            id: `bb_${Date.now()}`,
            date: newSale.date,
            description: `Sale ${newSale.billNumber} (${newSale.customerName || 'Walk-in'})`,
            type: 'IN',
            amount: newSale.paidAmount,
            mode: newSale.paymentMode
          }, ...prev]);
        }

        await refreshLocalStates();
        addAuditLog(currentUser?.name || 'Staff', currentUser?.role || 'Staff', `Generated POS Invoice ${newSale.billNumber}`, 'POS Billing', `Grand Total: ₹${newSale.grandTotal}, Paid: ₹${newSale.paidAmount}`);
        return saved.data;
      }
    });
  };

  // Purchase Operations
  const addPurchaseInvoice = async (purchaseData, currentUser) => {
    const invNum = purchaseData.invoiceNumber || `PUR-${Math.floor(1000 + Math.random() * 9000)}`;
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return runWithStatus({
      loadingMsg: 'Saving Purchase Invoice...',
      loadingMsgTa: 'கொள்முதல் பில் பதியப்படுகிறது...',
      successTitle: 'Purchase Saved Successfully',
      successTitleTa: 'கொள்முதல் வெற்றிகரமாக பதியப்பட்டது',
      successDesc: 'Stock purchase has been logged successfully.',
      successDescTa: 'விநியோகஸ்தர் கொள்முதல் விவரங்கள் கணக்கில் சேர்க்கப்பட்டது.',
      details: {
        'Vendor (சப்ளையர்)': purchaseData.vendorName || 'Supplier Vendor',
        'Invoice No (பில் எண்)': invNum,
        'Total Amount (மொத்த தொகை)': `₹${purchaseData.grandTotal.toLocaleString()}`,
        'Balance (பாக்கி)': `₹${purchaseData.balanceAmount.toLocaleString()}`,
        'Saved Time (நேரம்)': currentTime
      },
      actions: [
        { label: 'View Purchases', labelTa: 'கொள்முதல் பட்டியல்', path: '/purchases' },
        { label: 'Add Another Purchase', labelTa: 'புதிய கொள்முதல்', action: 'reset' },
        { label: 'Go to Dashboard', labelTa: 'முகப்பு', path: '/' }
      ],
      operation: async () => {
        const newPur = {
          invoiceNumber: invNum,
          date: purchaseData.date || new Date().toISOString().split('T')[0],
          ...purchaseData
        };

        const saved = await axios.post(`${API_BASE}/purchases`, newPur);

        // Increase Product Stocks
        for (const item of newPur.items) {
          const prod = products.find(p => p._id === item.productId || p.sku === item.sku || p.name === item.productName);
          if (prod) {
            await axios.put(`${API_BASE}/products/${prod._id}`, {
              currentStock: prod.currentStock + item.qty
            });
          }
        }

        // Update Vendor Outstanding
        if (newPur.vendorId) {
          const vend = vendors.find(v => v._id === newPur.vendorId || v.id === newPur.vendorId);
          if (vend) {
            await axios.put(`${API_BASE}/vendors/${vend._id}`, {
              outstandingBalance: (vend.outstandingBalance || 0) + (newPur.balanceAmount || 0)
            });
          }
        }

        await refreshLocalStates();
        addAuditLog(currentUser?.name || 'Manager', currentUser?.role || 'Manager', `Created Purchase Entry ${newPur.invoiceNumber}`, 'Purchases', `Total: ₹${newPur.grandTotal}, Vendor: ${newPur.vendorName}`);
        return saved.data;
      }
    });
  };

  // Expense Operations
  const addExpense = async (expenseData, currentUser) => {
    return runWithStatus({
      loadingMsg: 'Recording Expense...',
      loadingMsgTa: 'செலவு பதியப்படுகிறது...',
      successTitle: 'Expense Logged Successfully',
      successTitleTa: 'செலவு பதியப்பட்டது',
      successDesc: 'Utility expense has been logged successfully.',
      successDescTa: 'கடையில் செய்த இதர செலவு விவரங்கள் கணக்கில் சேர்க்கப்பட்டது.',
      details: {
        'Category (வகை)': expenseData.category,
        'Expense Title (செலவு விபரம்)': expenseData.title,
        'Amount (செலவு தொகை)': `₹${expenseData.amount.toLocaleString()}`,
        'Payment Mode (வகை)': expenseData.paymentMode
      },
      actions: [
        { label: 'View Expenses', labelTa: 'செலவு பட்டியல்', path: '/expenses' },
        { label: 'Log Another Expense', labelTa: 'புதிய செலவு பதிவு', action: 'reset' },
        { label: 'Go to Dashboard', labelTa: 'முகப்பு', path: '/' }
      ],
      operation: async () => {
        const newExp = {
          date: expenseData.date || new Date().toISOString().split('T')[0],
          ...expenseData
        };
        
        const saved = await axios.post(`${API_BASE}/expenses`, newExp);

        if (newExp.paymentMode === 'Cash') {
          setCashBook(prev => [{
            id: `cb_${Date.now()}`,
            date: newExp.date,
            description: `Expense: ${newExp.title}`,
            type: 'OUT',
            amount: newExp.amount,
            mode: 'Cash'
          }, ...prev]);
        } else {
          setBankBook(prev => [{
            id: `bb_${Date.now()}`,
            date: newExp.date,
            description: `Expense: ${newExp.title}`,
            type: 'OUT',
            amount: newExp.amount,
            mode: newExp.paymentMode
          }, ...prev]);
        }

        await refreshLocalStates();
        addAuditLog(currentUser?.name || 'User', currentUser?.role || 'Staff', `Recorded Expense: ${newExp.title}`, 'Expenses', `Amount: ₹${newExp.amount}, Category: ${newExp.category}`);
        return saved.data;
      }
    });
  };

  // Customer Operations
  const addCustomer = async (custData, currentUser) => {
    return runWithStatus({
      loadingMsg: 'Saving Customer Details...',
      loadingMsgTa: 'வாடிக்கையாளர் சேமிக்கப்படுகிறார்...',
      successTitle: 'Customer Saved Successfully',
      successTitleTa: 'வாடிக்கையாளர் சேர்க்கப்பட்டார்',
      successDesc: 'Customer registration has been registered.',
      successDescTa: 'வாடிக்கையாளர் கடன் கணக்கு பதியப்பட்டது.',
      details: {
        'Customer Name': custData.name,
        'Phone Number': custData.phone,
        'Opening Balance': `₹${custData.openingBalance || 0}`
      },
      actions: [
        { label: 'View Customer List', labelTa: 'வாடிக்கையாளர்கள்', path: '/customers' },
        { label: 'Go to Dashboard', labelTa: 'முகப்பு', path: '/' }
      ],
      operation: async () => {
        const newCust = {
          pendingAmount: Number(custData.openingBalance || 0),
          loyaltyPoints: 0,
          ...custData
        };
        const saved = await axios.post(`${API_BASE}/customers`, newCust);
        await refreshLocalStates();
        addAuditLog(currentUser?.name || 'User', currentUser?.role || 'Staff', `Added Customer: ${newCust.name}`, 'Customers', `Phone: ${newCust.phone}`);
        return saved.data;
      }
    });
  };

  const deleteCustomer = async (id, currentUser) => {
    return runWithStatus({
      loadingMsg: 'Deleting Customer Ledger...',
      loadingMsgTa: 'வாடிக்கையாளர் நீக்கப்படுகிறார்...',
      successTitle: 'Customer Deleted Successfully',
      successTitleTa: 'வாடிக்கையாளர் நீக்கப்பட்டார்',
      successDesc: 'Ledger account has been removed.',
      successDescTa: 'வாடிக்கையாளரின் கடன் கணக்கு விவரங்கள் நீக்கப்பட்டன.',
      details: {
        'Customer ID': id
      },
      actions: [
        { label: 'Return to list', labelTa: 'வாடிக்கையாளர்கள்', path: '/customers' },
        { label: 'Go to Dashboard', labelTa: 'முகப்பு', path: '/' }
      ],
      operation: async () => {
        const cust = customers.find(c => c._id === id);
        await axios.delete(`${API_BASE}/customers/${id}`);
        await refreshLocalStates();
        addAuditLog(currentUser?.name || 'User', currentUser?.role || 'Staff', `Deleted Customer: ${cust?.name}`, 'Customers', `ID: ${id}`);
      }
    });
  };

  const [fmcgCompanies, setFmcgCompanies] = useState(() => {
    const saved = localStorage.getItem('sl_fmcg_companies');
    if (saved) return JSON.parse(saved);
    return [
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
  });

  const recordCompanySelection = async (name) => {
    if (!name) return;
    setFmcgCompanies(prev => {
      const match = prev.find(c => c.en.toLowerCase() === name.toLowerCase() || c.ta?.toLowerCase() === name.toLowerCase());
      let updated;
      if (match) {
        updated = prev.map(c => c === match ? { ...c, count: (c.count || 0) + 1 } : c);
      } else {
        updated = [...prev, { en: name, ta: name, count: 1 }];
      }
      localStorage.setItem('sl_fmcg_companies', JSON.stringify(updated));
      return updated;
    });

    try {
      await axios.post(`${API_BASE}/companies`, { name });
    } catch (err) {
      console.error('Failed to record company selection in database:', err);
    }
  };

  const mongoDb = {
    getArchiveStats: () => ({
      sales: { active: sales.length, archived: 0 },
      purchases: { active: purchases.length, archived: 0 },
      expenses: { active: expenses.length, archived: 0 },
      totalActive: sales.length + purchases.length + expenses.length,
      totalArchived: 0
    }),
    archiveOlderData: async () => {
      try {
        const res = await axios.post(`${API_BASE}/settings/archive`);
        return res.data.count || 0;
      } catch {
        return 0;
      }
    },
    restoreMonth: async (month) => {
      return 0;
    },
    products: { find: () => products },
    customers: { find: () => customers },
    vendors: { find: () => vendors },
    sales: { documents: sales, archivedDocuments: [] },
    purchases: { documents: purchases, archivedDocuments: [] },
    expenses: { documents: expenses, archivedDocuments: [] },
    tasks: { find: () => tasks }
  };

  // Vendor Operations
  const addVendor = async (vendData, currentUser) => {
    return runWithStatus({
      loadingMsg: 'Saving Vendor Profile...',
      loadingMsgTa: 'சப்ளையர் சேமிக்கப்படுகிறார்...',
      successTitle: 'Vendor Added Successfully',
      successTitleTa: 'சப்ளையர் சேர்க்கப்பட்டார்',
      successDesc: 'Supplier profile has been registered.',
      successDescTa: 'சப்ளையர் சுயவிவர கணக்கு பதியப்பட்டது.',
      details: {
        'Vendor Name': vendData.name,
        'Company Brand': vendData.company || 'Local distributor',
        'Phone Number': vendData.phone,
        'GSTIN Number': vendData.gstin || 'N/A'
      },
      actions: [
        { label: 'View Vendor list', labelTa: 'சப்ளையர்கள்', path: '/vendors' },
        { label: 'Go to Dashboard', labelTa: 'முகப்பு', path: '/' }
      ],
      operation: async () => {
        const newVend = {
          outstandingBalance: Number(vendData.openingBalance || 0),
          ...vendData
        };
        const saved = await axios.post(`${API_BASE}/vendors`, newVend);
        await refreshLocalStates();
        addAuditLog(currentUser?.name || 'User', currentUser?.role || 'Staff', `Added Vendor: ${newVend.name}`, 'Vendors', `GSTIN: ${newVend.gstin}`);
        return saved.data;
      }
    });
  };

  const deleteVendor = async (id, currentUser) => {
    return runWithStatus({
      loadingMsg: 'Deleting Vendor Supplier...',
      loadingMsgTa: 'சப்ளையர் கணக்கு நீக்கப்படுகிறது...',
      successTitle: 'Vendor Deleted Successfully',
      successTitleTa: 'சப்ளையர் நீக்கப்பட்டார்',
      successDesc: 'Vendor supplier details have been removed.',
      successDescTa: 'சப்ளையரின் பட்டுவாடா கணக்கு நீக்கப்பட்டது.',
      details: {
        'Vendor ID': id
      },
      actions: [
        { label: 'Return to list', labelTa: 'சப்ளையர்கள்', path: '/vendors' },
        { label: 'Go to Dashboard', labelTa: 'முகப்பு', path: '/' }
      ],
      operation: async () => {
        const vend = vendors.find(v => v._id === id);
        await axios.delete(`${API_BASE}/vendors/${id}`);
        await refreshLocalStates();
        addAuditLog(currentUser?.name || 'User', currentUser?.role || 'Staff', `Deleted Vendor: ${vend?.name}`, 'Vendors', `ID: ${id}`);
      }
    });
  };

  // Task Operations
  const addTask = async (taskText) => {
    if (!taskText.trim()) return;
    const newTask = {
      text: taskText,
      completed: false,
      date: new Date().toISOString().split('T')[0]
    };
    await axios.post(`${API_BASE}/tasks`, newTask);
    await refreshLocalStates();
  };

  const toggleTaskComplete = async (id) => {
    const t = tasks.find(tsk => tsk._id === id);
    if (t) {
      await axios.put(`${API_BASE}/tasks/${id}`, { completed: !t.completed });
      await refreshLocalStates();
    }
  };

  const deleteTask = async (id) => {
    await axios.delete(`${API_BASE}/tasks/${id}`);
    await refreshLocalStates();
  };

  // Uploaded Bills & Due Operations
  const addUploadedBill = async (billData, currentUser) => {
    const newBill = {
      id: `bill_${Date.now()}`,
      uploadDate: new Date().toISOString().split('T')[0],
      ...billData
    };
    const response = await axios.post(`${API_BASE}/bills`, newBill);
    await refreshLocalStates();
    addAuditLog(currentUser?.name || 'User', currentUser?.role || 'Staff', `Uploaded Bill: ${newBill.invoiceNumber || newBill.billNumber}`, 'Bills & Due', `Total: ₹${newBill.grandTotal}, Type: ${newBill.type}`);
    return response.data;
  };

  const updateUploadedBill = async (id, updatedFields) => {
    await axios.put(`${API_BASE}/bills/${id}`, updatedFields);
    await refreshLocalStates();
  };

  const recordVendorPayment = async (vendorId, billId, amount, paymentMode, reference, date, currentUser) => {
    const vendorName = vendors.find(v => v._id === vendorId || v.id === vendorId)?.name || 'Vendor';
    const vend = vendors.find(v => v._id === vendorId || v.id === vendorId);

    return runWithStatus({
      loadingMsg: 'Recording Vendor Payment...',
      loadingMsgTa: 'சப்ளையர் பட்டுவாடா பதியப்படுகிறது...',
      successTitle: 'Vendor Payment Recorded',
      successTitleTa: 'பட்டுவாடா பதியப்பட்டது',
      successDesc: 'Disbursed payment recorded successfully in cash book.',
      successDescTa: 'சப்ளையர் பட்டுவாடா ரொக்கப் பதிவேட்டில் வெற்றிகரமாக சேர்க்கப்பட்டது.',
      details: {
        'Vendor (சப்ளையர்)': vendorName,
        'Amount Paid (பட்டுவாடா)': `₹${amount.toLocaleString()}`,
        'Payment Mode (வகை)': paymentMode,
        'Reference No (குறிப்பு)': reference || 'N/A'
      },
      actions: [
        { label: 'View Bills & Dues', labelTa: 'பில்கள் & நிலுவைகள்', path: '/bills-due' },
        { label: 'Go to Dashboard', labelTa: 'முகப்பு', path: '/' }
      ],
      operation: async () => {
        // Deduct Vendor Outstanding Balance
        if (vend) {
          await axios.put(`${API_BASE}/vendors/${vend._id}`, {
            outstandingBalance: Math.max(0, (vend.outstandingBalance || 0) - amount)
          });
        }

        // Update Bill Balance
        const bill = uploadedBills.find(b => b.id === billId || b._id === billId);
        if (bill) {
          const newPaid = (bill.paidAmount || 0) + amount;
          const newBal = Math.max(0, bill.grandTotal - newPaid);
          await axios.put(`${API_BASE}/bills/${bill.id}`, {
            paidAmount: newPaid,
            balanceAmount: newBal,
            status: newBal === 0 ? 'Paid' : newPaid > 0 ? 'Partial' : 'Pending'
          });
        }

        // Add flow entry to Cash/Bank books
        const desc = `Vendor Pay: ${vendorName} (Ref: ${reference})`;
        if (paymentMode === 'Cash') {
          setCashBook(prev => [{
            id: `cb_${Date.now()}`,
            date: date || new Date().toISOString().split('T')[0],
            description: desc,
            type: 'OUT',
            amount,
            mode: 'Cash'
          }, ...prev]);
        } else {
          setBankBook(prev => [{
            id: `bb_${Date.now()}`,
            date: date || new Date().toISOString().split('T')[0],
            description: desc,
            type: 'OUT',
            amount,
            mode: paymentMode
          }, ...prev]);
        }

        await refreshLocalStates();
        addAuditLog(currentUser?.name || 'User', currentUser?.role || 'Manager', `Paid Vendor Due: ₹${amount}`, 'Bills & Due', `Vendor: ${vendorName}, Mode: ${paymentMode}`);
      }
    });
  };

  const recordCustomerCollection = async (customerId, billId, amount, paymentMode, reference, date, currentUser) => {
    const custName = customers.find(c => c._id === customerId || c.id === customerId)?.name || 'Customer';
    const cust = customers.find(c => c._id === customerId || c.id === customerId);

    return runWithStatus({
      loadingMsg: 'Recording Customer Collection...',
      loadingMsgTa: 'வாடிக்கையாளர் வரவு பதியப்படுகிறது...',
      successTitle: 'Customer Collection Recorded',
      successTitleTa: 'நிலுவை வரவு பதியப்பட்டது',
      successDesc: 'Customer payment collection has been recorded.',
      successDescTa: 'வாடிக்கையாளர் செலுத்திய நிலுவைத் தொகை கணக்கில் சேர்க்கப்பட்டது.',
      details: {
        'Customer (வாடிக்கையாளர்)': custName,
        'Amount Collected (வரவு)': `₹${amount.toLocaleString()}`,
        'Payment Mode (வகை)': paymentMode,
        'Reference No (குறிப்பு)': reference || 'N/A'
      },
      actions: [
        { label: 'View Bills & Dues', labelTa: 'பில்கள் & நிலுவைகள்', path: '/bills-due' },
        { label: 'Go to Dashboard', labelTa: 'முகப்பு', path: '/' }
      ],
      operation: async () => {
        // Deduct Customer Pending Amount
        if (cust) {
          await axios.put(`${API_BASE}/customers/${cust._id}`, {
            pendingAmount: Math.max(0, (cust.pendingAmount || 0) - amount)
          });
        }

        // Update Bill Balance
        const bill = uploadedBills.find(b => b.id === billId || b._id === billId);
        if (bill) {
          const newPaid = (bill.paidAmount || 0) + amount;
          const newBal = Math.max(0, bill.grandTotal - newPaid);
          await axios.put(`${API_BASE}/bills/${bill.id}`, {
            paidAmount: newPaid,
            balanceAmount: newBal,
            status: newBal === 0 ? 'Paid' : newPaid > 0 ? 'Partial' : 'Pending'
          });
        }

        // Register cash flow in Cash/Bank Book
        const desc = `Customer Collection: ${custName} (Ref: ${reference})`;
        if (paymentMode === 'Cash') {
          setCashBook(prev => [{
            id: `cb_${Date.now()}`,
            date: date || new Date().toISOString().split('T')[0],
            description: desc,
            type: 'IN',
            amount,
            mode: 'Cash'
          }, ...prev]);
        } else {
          setBankBook(prev => [{
            id: `bb_${Date.now()}`,
            date: date || new Date().toISOString().split('T')[0],
            description: desc,
            type: 'IN',
            amount,
            mode: paymentMode
          }, ...prev]);
        }

        await refreshLocalStates();
        addAuditLog(currentUser?.name || 'User', currentUser?.role || 'Staff', `Collected Customer Due: ₹${amount}`, 'Bills & Due', `Customer: ${custName}, Mode: ${paymentMode}`);
      }
    });
  };

  // Calculations for Dashboard KPI Cards
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySalesTotal = sales
    .filter(s => s.date === todayStr)
    .reduce((acc, curr) => acc + (curr.grandTotal || 0), 0);

  const todayPurchaseTotal = purchases
    .filter(p => p.date === todayStr)
    .reduce((acc, curr) => acc + (curr.grandTotal || 0), 0);

  const todayCollectionTotal = sales
    .filter(s => s.date === todayStr)
    .reduce((acc, curr) => acc + (curr.paidAmount || 0), 0);

  const todayExpensesTotal = expenses
    .filter(e => e.date === todayStr)
    .reduce((acc, curr) => acc + (curr.amount || 0), 0);

  const totalVendorOutstanding = vendors.reduce((acc, curr) => acc + (curr.outstandingBalance || 0), 0);
  const totalCustomerPending = customers.reduce((acc, curr) => acc + (curr.pendingAmount || 0), 0);

  const cashInHand = cashBook.reduce((acc, curr) => curr.type === 'IN' ? acc + curr.amount : acc - curr.amount, 0);
  const bankBalance = bankBook.reduce((acc, curr) => curr.type === 'IN' ? acc + curr.amount : acc - curr.amount, 0);

  const totalSalesAllTime = sales.reduce((acc, curr) => acc + (curr.grandTotal || 0), 0);
  const totalPurchasesAllTime = purchases.reduce((acc, curr) => acc + (curr.grandTotal || 0), 0);
  const totalExpensesAllTime = expenses.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const netProfitTotal = (totalSalesAllTime - totalPurchasesAllTime - totalExpensesAllTime);

  const lowStockCount = products.filter(p => p.currentStock <= p.minimumStock).length;

  return (
    <StoreContext.Provider value={{
      language,
      setLanguage,
      darkMode,
      setDarkMode,
      t,
      storeProfile,
      setStoreProfile,
      products,
      categories,
      customers,
      vendors,
      sales,
      purchases,
      expenses,
      tasks, 
      auditLogs,
      cashBook,
      bankBook,
      apiKey,
      setApiKey,
      uploadedBills,
      setUploadedBills,
      fmcgCompanies,
      recordCompanySelection,
      actionStatus,
      setActionStatus,
      dbLoading,
      mongoDb,
      // Helper Methods
      addProduct,
      updateProduct,
      deleteProduct,
      adjustStock,
      addSaleInvoice,
      addPurchaseInvoice,
      addExpense,
      addCustomer,
      deleteCustomer,
      addVendor,
      deleteVendor,
      addTask,
      toggleTaskComplete,
      deleteTask,
      addAuditLog,
      addUploadedBill,
      updateUploadedBill,
      recordVendorPayment,
      recordCustomerCollection,
      refreshLocalStates,
      metrics: {
        todaySalesTotal,
        todayPurchaseTotal,
        todayCollectionTotal,
        todayExpensesTotal,
        totalVendorOutstanding,
        totalCustomerPending,
        cashInHand,
        bankBalance,
        netProfitTotal,
        lowStockCount
      }
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
