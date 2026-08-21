import React, { useState, useEffect, useMemo } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  AlertTriangle, 
  Edit, 
  Trash2, 
  Sliders, 
  FileSpreadsheet, 
  FileText, 
  Filter, 
  Tag, 
  Calendar, 
  Boxes, 
  DollarSign, 
  User, 
  CheckCircle2, 
  AlertCircle
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { generateMultiSheetExcel, generatePdfReport } from '../utils/exportUtils';
import { sampleProducts } from '../data/sampleProducts';

export const Inventory = () => {
  const { 
    products, 
    categories, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    adjustStock, 
    storeProfile, 
    metrics, 
    t, 
    language 
  } = useStore();
  const { user, canAccess } = useAuth();

  // Search & Filter States
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedBrand, setSelectedBrand] = useState('ALL');
  const [selectedStockStatus, setSelectedStockStatus] = useState('ALL');
  const [selectedExpiryStatus, setSelectedExpiryStatus] = useState('ALL');

  // Modals & Action States
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProd, setEditingProd] = useState(null);

  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustingProd, setAdjustingProd] = useState(null);
  const [adjustQty, setAdjustQty] = useState(0);
  const [adjustReason, setAdjustReason] = useState('Inventory Count Audit');

  // Success Confirmation Modal States
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [savedProduct, setSavedProduct] = useState(null);

  // Toast Notification state
  const [toast, setToast] = useState({ message: '', type: 'success', visible: false });

  const showToast = (message, type = 'success') => {
    setToast({ message, type, visible: true });
  };

  useEffect(() => {
    if (toast.visible) {
      const timer = setTimeout(() => {
        setToast(prev => ({ ...prev, visible: false }));
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast.visible, toast.message, toast.type]);

  // Form State (No Barcode)
  const [formData, setFormData] = useState({
    name: '',
    category: 'Rice & Grains',
    brand: '',
    sku: '',
    purchasePrice: '',
    sellingPrice: '',
    mrp: '',
    currentStock: '',
    minimumStock: '5',
    expiryDate: '',
    supplier: '',
    unit: 'Pcs'
  });

  // Demo Mode Detection
  // If localStorage says we have added products or the database actually has products, disable demo mode.
  const [hasAddedProducts, setHasAddedProducts] = useState(() => {
    return localStorage.getItem('has_added_products') === 'true';
  });

  useEffect(() => {
    if (products.length > 0 && !hasAddedProducts) {
      setHasAddedProducts(true);
      localStorage.setItem('has_added_products', 'true');
    }
  }, [products, hasAddedProducts]);

  const isDemoMode = !hasAddedProducts && products.length === 0;

  // Active products list: Merge database products with Tamil Nadu grocery sample products.
  // We filter out any sample products that have duplicate names or SKUs.
  const activeProducts = useMemo(() => {
    const dbProds = products || [];
    const filteredSamples = sampleProducts.filter(sp => 
      !dbProds.some(dp => dp.name?.toLowerCase() === sp.name?.toLowerCase() || dp.sku?.toLowerCase() === sp.sku?.toLowerCase())
    );
    return [...dbProds, ...filteredSamples];
  }, [products]);

  // Derived unique brand list from active products for filter dropdown
  const uniqueBrands = useMemo(() => {
    const brands = activeProducts
      .map(p => p.brand)
      .filter(Boolean)
      .map(b => b.trim());
    return Array.from(new Set(brands)).sort();
  }, [activeProducts]);

  // Calculate Expiry Status helper
  const getExpiryStatus = (expiryDate) => {
    if (!expiryDate || expiryDate === 'N/A') return 'GOOD';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(expiryDate);
    exp.setHours(0, 0, 0, 0);
    if (isNaN(exp.getTime())) return 'GOOD';
    
    const diffTime = exp.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'EXPIRED';
    if (diffDays <= 30) return 'NEAR_EXPIRY';
    return 'GOOD';
  };

  // Filtered Products based on search and filters (No Barcode search)
  const filteredProducts = useMemo(() => {
    return activeProducts.filter(p => {
      // Real-time search
      const matchesSearch = 
        (p.name || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.brand || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.sku || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.supplier || '').toLowerCase().includes(search.toLowerCase());

      // Filter by Category
      const matchesCat = selectedCategory === 'ALL' || p.category === selectedCategory;

      // Filter by Brand
      const matchesBrand = selectedBrand === 'ALL' || p.brand === selectedBrand;

      // Filter by Stock Status
      let matchesStock = true;
      const isOut = p.currentStock <= 0;
      const isLow = p.currentStock > 0 && p.currentStock <= (Number(p.minimumStock) || 5);
      const isIn = p.currentStock > (Number(p.minimumStock) || 5);

      if (selectedStockStatus === 'IN_STOCK') {
        matchesStock = isIn;
      } else if (selectedStockStatus === 'LOW_STOCK') {
        matchesStock = isLow;
      } else if (selectedStockStatus === 'OUT_OF_STOCK') {
        matchesStock = isOut;
      }

      // Filter by Expiry Status
      let matchesExpiry = true;
      const expStatus = getExpiryStatus(p.expiryDate);
      if (selectedExpiryStatus !== 'ALL') {
        matchesExpiry = expStatus === selectedExpiryStatus;
      }

      return matchesSearch && matchesCat && matchesBrand && matchesStock && matchesExpiry;
    });
  }, [activeProducts, search, selectedCategory, selectedBrand, selectedStockStatus, selectedExpiryStatus]);

  // Compute stats based on current active products list
  const activeMetrics = useMemo(() => {
    const lowStock = activeProducts.filter(p => p.currentStock <= (Number(p.minimumStock) || 5)).length;
    return {
      totalCount: activeProducts.length,
      lowStockCount: lowStock
    };
  }, [activeProducts]);

  const handleOpenAdd = () => {
    setEditingProd(null);
    setFormData({
      name: '',
      category: categories[0] || 'Rice & Grains',
      brand: '',
      sku: `SKU-${Math.floor(100 + Math.random() * 900)}`,
      purchasePrice: '',
      sellingPrice: '',
      mrp: '',
      currentStock: '20',
      minimumStock: '5',
      expiryDate: '',
      supplier: '',
      unit: 'Pcs'
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProd(p);
    setFormData({
      name: p.name || '',
      category: p.category || categories[0] || 'Rice & Grains',
      brand: p.brand || '',
      sku: p.sku || '',
      purchasePrice: p.purchasePrice !== undefined ? p.purchasePrice.toString() : '',
      sellingPrice: p.sellingPrice !== undefined ? p.sellingPrice.toString() : '',
      mrp: p.mrp !== undefined ? p.mrp.toString() : '',
      currentStock: p.currentStock !== undefined ? p.currentStock.toString() : '0',
      minimumStock: p.minimumStock !== undefined ? p.minimumStock.toString() : '5',
      expiryDate: p.expiryDate || '',
      supplier: p.supplier || '',
      unit: p.unit || 'Pcs'
    });
    setShowAddModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();

    // Client-side validations
    if (!formData.name?.trim()) {
      showToast(language === 'ta' ? 'பொருள் பெயர் தேவை' : 'Product name is required.', 'error');
      return;
    }
    if (!formData.category?.trim()) {
      showToast(language === 'ta' ? 'பிரிவு தேவை' : 'Category is required.', 'error');
      return;
    }
    if (!formData.brand?.trim()) {
      showToast(language === 'ta' ? 'பிராண்ட் தேவை' : 'Brand is required.', 'error');
      return;
    }
    if (!formData.sku?.trim()) {
      showToast(language === 'ta' ? 'SKU தேவை' : 'SKU is required.', 'error');
      return;
    }
    if (formData.purchasePrice === undefined || formData.purchasePrice === '') {
      showToast(language === 'ta' ? 'கொள்முதல் விலை தேவை' : 'Purchase price is required.', 'error');
      return;
    }
    if (formData.sellingPrice === undefined || formData.sellingPrice === '') {
      showToast(language === 'ta' ? 'விற்பனை விலை தேவை' : 'Selling price is required.', 'error');
      return;
    }
    if (formData.currentStock === undefined || formData.currentStock === '') {
      showToast(language === 'ta' ? 'இருப்பு அளவு தேவை' : 'Current stock is required.', 'error');
      return;
    }
    if (!formData.unit?.trim()) {
      showToast(language === 'ta' ? 'அலகு தேவை' : 'Unit is required.', 'error');
      return;
    }
    if (!formData.supplier?.trim()) {
      showToast(language === 'ta' ? 'விநியோகஸ்தர் தேவை' : 'Supplier is required.', 'error');
      return;
    }

    try {
      let savedResult;
      if (editingProd && !editingProd.id?.toString().startsWith('demo_')) {
        await updateProduct(editingProd._id || editingProd.id, formData, user);
        savedResult = { ...formData, _id: editingProd._id || editingProd.id };
        showToast(language === 'ta' ? 'பொருள் வெற்றிகரமாக புதுப்பிக்கப்பட்டது.' : '✅ Product updated successfully.');
        setShowAddModal(false);
      } else {
        const added = await addProduct(formData, user);
        savedResult = added || { ...formData, _id: 'local_temp_' + Date.now() };
        
        // Show success confirmation dialog instead of just closing
        setSavedProduct(savedResult);
        setShowSuccessModal(true);
        setShowAddModal(false);

        if (!hasAddedProducts) {
          setHasAddedProducts(true);
          localStorage.setItem('has_added_products', 'true');
        }
      }
    } catch (err) {
      console.error('Failed to save product:', err);
      const errorMsg = err.response?.data?.error || err.message || 'Server error occurred.';
      showToast(errorMsg, 'error');
    }
  };

  const handleSaveAdjustment = async () => {
    if (!adjustingProd || adjustQty === 0) return;
    if (adjustingProd.id?.toString().startsWith('demo_')) {
      showToast(language === 'ta' ? 'டெமோ தயாரிப்புகளுக்கு இருப்பு சரிசெய்தல் முடக்கப்பட்டுள்ளது.' : 'Stock adjustments are disabled for demo products. Add a custom product to use this feature!', 'error');
      return;
    }
    try {
      await adjustStock(adjustingProd._id || adjustingProd.id, Number(adjustQty), adjustReason, user);
      showToast(language === 'ta' ? 'இருப்பு அளவு சரிசெய்யப்பட்டது.' : '✅ Stock adjusted successfully.');
      setShowAdjustModal(false);
    } catch (err) {
      console.error('Failed to adjust stock:', err);
      const errorMsg = err.response?.data?.error || err.message || 'Server error occurred.';
      showToast(errorMsg, 'error');
    }
  };

  const handleDeleteProduct = async (prod) => {
    if (prod.id?.toString().startsWith('demo_')) {
      showToast(language === 'ta' ? 'டெமோ பொருட்களை நீக்க முடியாது.' : 'Demo products cannot be deleted. Add your first custom product to exit demo mode!', 'error');
      return;
    }
    if (confirm(`Are you sure you want to delete ${prod.name}?`)) {
      try {
        await deleteProduct(prod._id || prod.id, user);
        showToast(language === 'ta' ? 'பொருள் நீக்கப்பட்டது.' : '✅ Product deleted successfully.');
      } catch (err) {
        console.error('Failed to delete product:', err);
        const errorMsg = err.response?.data?.error || err.message || 'Server error occurred.';
        showToast(errorMsg, 'error');
      }
    }
  };

  // Helper for computing stock badge display
  const renderStockBadge = (stock, minStock) => {
    const isOut = stock <= 0;
    const isLow = stock > 0 && stock <= (Number(minStock) || 5);
    
    if (isOut) {
      return (
        <span className="px-2 py-0.5 rounded font-mono font-extrabold text-[10px] bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400">
          Out of Stock
        </span>
      );
    }
    if (isLow) {
      return (
        <span className="px-2 py-0.5 rounded font-mono font-extrabold text-[10px] bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
          Low Stock ({stock})
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded font-mono font-extrabold text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400">
        In Stock ({stock})
      </span>
    );
  };

  // Helper for computing expiry badge display
  const renderExpiryBadge = (expiryDate) => {
    const status = getExpiryStatus(expiryDate);
    if (!expiryDate || expiryDate === 'N/A') {
      return <span className="text-slate-400 font-medium">N/A</span>;
    }
    if (status === 'EXPIRED') {
      return (
        <span className="px-1.5 py-0.5 rounded font-bold text-[10px] bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400">
          Expired ({expiryDate})
        </span>
      );
    }
    if (status === 'NEAR_EXPIRY') {
      return (
        <span className="px-1.5 py-0.5 rounded font-bold text-[10px] bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
          Near Expiry ({expiryDate})
        </span>
      );
    }
    return <span className="text-slate-600 dark:text-slate-400 font-semibold">{expiryDate}</span>;
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Top Banner Card */}
      <div className="erp-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 rounded-xl">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Package className="w-5 h-5 text-brand-600" /> {t('navInventory')}
            {isDemoMode && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200 animate-pulse">
                Demo Mode
              </span>
            )}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Total {activeMetrics.totalCount} Products | {t('lowStockAlerts')}: <strong className="text-red-600">{activeMetrics.lowStockCount}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => generateMultiSheetExcel(storeProfile, { products: activeProducts, sales: [], purchases: [], customers: [], vendors: [], expenses: [], metrics })}
            className="px-3 py-1.5 rounded font-bold bg-emerald-50 text-emerald-700 border border-emerald-300 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-800 text-xs flex items-center gap-1 hover:bg-emerald-100 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
          </button>
          <button
            onClick={() => generatePdfReport('Inventory Report', [{ header: 'SKU', key: 'sku' }, { header: 'Name', key: 'name' }, { header: 'Stock', key: 'currentStock' }], activeProducts, storeProfile)}
            className="px-3 py-1.5 rounded font-bold bg-blue-50 text-blue-700 border border-blue-300 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-800 text-xs flex items-center gap-1 hover:bg-blue-100 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" /> PDF
          </button>

          {canAccess('PRODUCT_EDIT') && (
            <button onClick={handleOpenAdd} className="erp-button-primary flex items-center gap-1.5 shadow-sm text-xs py-1.5 px-3 rounded font-bold bg-brand-600 text-white hover:bg-brand-700 transition-colors">
              <Plus className="w-4 h-4" /> {language === 'ta' ? '+ புதிய பொருள்' : '+ Add Item'}
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="erp-card p-4 bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          {/* Search Bar (No Barcode) */}
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 col-span-1 sm:col-span-2 md:col-span-1">
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <input
              type="text"
              placeholder={language === 'ta' ? 'தேடுக...' : 'Search by Name, Brand, SKU, Supplier...'}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-transparent text-xs text-slate-800 dark:text-slate-100 focus:outline-none w-full"
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-col">
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold focus:outline-none"
            >
              <option value="ALL">{language === 'ta' ? 'அனைத்து பிரிவுகள்' : 'All Categories'}</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Brand Filter */}
          <div className="flex flex-col">
            <select
              value={selectedBrand}
              onChange={e => setSelectedBrand(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold focus:outline-none"
            >
              <option value="ALL">{language === 'ta' ? 'அனைத்து பிராண்டுகள்' : 'All Brands'}</option>
              {uniqueBrands.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          {/* Stock Status Filter */}
          <div className="flex flex-col">
            <select
              value={selectedStockStatus}
              onChange={e => setSelectedStockStatus(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold focus:outline-none"
            >
              <option value="ALL">{language === 'ta' ? 'அனைத்து இருப்பு நிலைகள்' : 'All Stock Statuses'}</option>
              <option value="IN_STOCK">{language === 'ta' ? 'இருப்பில் உள்ளது' : 'In Stock'}</option>
              <option value="LOW_STOCK">{language === 'ta' ? 'குறைந்த இருப்பு' : 'Low Stock'}</option>
              <option value="OUT_OF_STOCK">{language === 'ta' ? 'இருப்பு இல்லை' : 'Out of Stock'}</option>
            </select>
          </div>

          {/* Expiry Status Filter */}
          <div className="flex flex-col">
            <select
              value={selectedExpiryStatus}
              onChange={e => setSelectedExpiryStatus(e.target.value)}
              className="bg-slate-100 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold focus:outline-none"
            >
              <option value="ALL">{language === 'ta' ? 'அனைத்து காலாவதி நிலைகள்' : 'All Expiry Statuses'}</option>
              <option value="GOOD">{language === 'ta' ? 'நல்ல நிலையில் உள்ளவை' : 'Good Expiry / NA'}</option>
              <option value="NEAR_EXPIRY">{language === 'ta' ? 'காலாவதியாக உள்ளது (<30 நாட்கள்)' : 'Near Expiry (< 30 days)'}</option>
              <option value="EXPIRED">{language === 'ta' ? 'காலாவதியானவை' : 'Expired'}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main List Display (Table on Desktop, Cards on Mobile) */}
      {filteredProducts.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4 shadow-sm text-center">
          <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full">
            <Package className="w-12 h-12 text-slate-400 dark:text-slate-600" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {language === 'ta' ? 'பொருட்கள் எதுவும் காணப்படவில்லை.' : 'No products found.'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              {language === 'ta' ? 'உங்கள் தேடலை மாற்றவும் அல்லது புதிய பொருளைச் சேர்க்கவும்.' : 'There are no products matching your search criteria or the inventory is currently empty.'}
            </p>
          </div>
          {canAccess('PRODUCT_EDIT') && (
            <button 
              onClick={handleOpenAdd} 
              className="px-4 py-2 bg-brand-600 text-white font-bold rounded-lg hover:bg-brand-700 transition-colors flex items-center gap-1.5 shadow-sm text-xs"
            >
              <Plus className="w-4 h-4" /> 
              {language === 'ta' ? 'முதல் பொருளைச் சேர்க்கவும்' : 'Add Your First Product'}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table View (No Barcode column) */}
          <div className="hidden md:block erp-table-container bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="erp-table w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold uppercase text-[10px]">
                    <th className="p-3">{t('thItemName')}</th>
                    <th className="p-3">Brand</th>
                    <th className="p-3">{t('thCategory')}</th>
                    <th className="p-3">{t('thSKU')}</th>
                    <th className="p-3 text-right">{t('thPurchaseRate')}</th>
                    <th className="p-3 text-right">{t('thSaleRate')}</th>
                    <th className="p-3 text-center">Status & Stock</th>
                    <th className="p-3">{t('thExpiryDate')}</th>
                    <th className="p-3 text-center">{t('actions')}</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredProducts.map(p => {
                    const id = p._id || p.id;
                    return (
                      <tr key={id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                        <td className="p-3 font-bold text-slate-950 dark:text-white">
                          {p.name}
                          <span className="block text-[10px] text-slate-400 dark:text-slate-500 font-normal">Supplier: {p.supplier || 'N/A'}</span>
                        </td>
                        <td className="p-3 text-slate-700 dark:text-slate-300 font-medium">
                          {p.brand || <span className="text-slate-400 font-normal">Local</span>}
                        </td>
                        <td className="p-3">
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold">{p.category}</span>
                        </td>
                        <td className="p-3 font-mono text-[10px] text-slate-600 dark:text-slate-400">{p.sku || 'N/A'}</td>
                        <td className="p-3 text-right font-mono text-slate-700 dark:text-slate-300">₹{p.purchasePrice}</td>
                        <td className="p-3 text-right font-mono font-extrabold text-slate-955 dark:text-white">₹{p.sellingPrice}</td>
                        <td className="p-3 text-center">
                          <div className="flex flex-col items-center gap-1">
                            {renderStockBadge(p.currentStock, p.minimumStock)}
                            <span className="text-[10px] text-slate-400 font-semibold">{p.unit}</span>
                          </div>
                        </td>
                        <td className="p-3">
                          {renderExpiryBadge(p.expiryDate)}
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button 
                              onClick={() => { setAdjustingProd(p); setAdjustQty(0); setShowAdjustModal(true); }} 
                              className="p-1.5 text-emerald-700 dark:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                              title="Adjust Stock"
                            >
                              <Sliders className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => handleOpenEdit(p)} 
                              className="p-1.5 text-brand-600 dark:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                              title="Edit Product"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => handleDeleteProduct(p)} 
                              className="p-1.5 text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                              title="Delete Product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards View (No Barcode display) */}
          <div className="block md:hidden grid grid-cols-1 gap-4">
            {filteredProducts.map(p => {
              const id = p._id || p.id;
              return (
                <div 
                  key={id} 
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow relative space-y-3"
                >
                  {/* Card Header */}
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-955 dark:text-white leading-tight">
                        {p.name}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-400 font-bold">
                          {p.category}
                        </span>
                        {p.brand && (
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                            Brand: <strong className="text-slate-700 dark:text-slate-300">{p.brand}</strong>
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end flex-shrink-0">
                      <span className="text-sm font-extrabold text-slate-955 dark:text-white font-mono">
                        ₹{p.sellingPrice}
                      </span>
                      <span className="text-[9px] text-slate-400 dark:text-slate-500">
                        P: ₹{p.purchasePrice}
                      </span>
                    </div>
                  </div>

                  {/* Card Attributes Grid */}
                  <div className="grid grid-cols-2 gap-y-2 gap-x-4 border-t border-b border-slate-100 dark:border-slate-800 py-3 text-[11px] text-slate-600 dark:text-slate-400">
                    <div>
                      <span className="block text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase">SKU</span>
                      <span className="font-mono font-medium">{p.sku || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase">Stock Status</span>
                      <div className="mt-0.5">{renderStockBadge(p.currentStock, p.minimumStock)}</div>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase">Expiry Date</span>
                      <div className="mt-0.5">{renderExpiryBadge(p.expiryDate)}</div>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase">Supplier & Unit</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">{p.supplier || 'N/A'} ({p.unit})</span>
                    </div>
                  </div>

                  {/* Card Actions Footer */}
                  <div className="flex justify-end gap-1.5 pt-1">
                    <button 
                      onClick={() => { setAdjustingProd(p); setAdjustQty(0); setShowAdjustModal(true); }} 
                      className="px-2.5 py-1.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900 text-[10px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <Sliders className="w-3 h-3" /> Adjust Stock
                    </button>
                    <button 
                      onClick={() => handleOpenEdit(p)} 
                      className="px-2.5 py-1.5 rounded bg-brand-50 text-brand-700 border border-brand-200 hover:bg-brand-100 dark:bg-brand-950/20 dark:text-brand-400 dark:border-brand-900 text-[10px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <Edit className="w-3 h-3" /> Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteProduct(p)} 
                      className="px-2.5 py-1.5 rounded bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900 text-[10px] font-bold flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Product Add & Edit Modal (No Barcode input) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Package className="w-4 h-4 text-brand-600" />
                {editingProd ? (language === 'ta' ? 'பொருளைத் திருத்தவும்' : 'Edit Product') : (language === 'ta' ? 'புதிய பொருள் சேர்க்க' : 'Add New Product')}
              </h3>
              <button 
                onClick={() => setShowAddModal(false)} 
                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {/* Product Name */}
              <div className="col-span-1 sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {language === 'ta' ? 'பொருள் பெயர் *' : 'Product Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="erp-input w-full font-semibold px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                  placeholder="e.g. Aashirvaad Atta - 10kg"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('thCategory')} *
                </label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="erp-input w-full px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Brand */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Brand *</label>
                <input
                  type="text"
                  required
                  value={formData.brand}
                  onChange={e => setFormData({ ...formData, brand: e.target.value })}
                  className="erp-input w-full px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                  placeholder="e.g. Aashirvaad"
                />
              </div>

              {/* SKU */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">SKU *</label>
                <input
                  type="text"
                  required
                  value={formData.sku}
                  onChange={e => setFormData({ ...formData, sku: e.target.value })}
                  className="erp-input w-full font-mono px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                  placeholder="e.g. SKU-ATTA-10K"
                />
              </div>

              {/* Purchase Price */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('thPurchaseRate')} (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={formData.purchasePrice}
                  onChange={e => setFormData({ ...formData, purchasePrice: e.target.value })}
                  className="erp-input w-full font-mono px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                  placeholder="0.00"
                />
              </div>

              {/* Selling Price */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('thSaleRate')} (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={formData.sellingPrice}
                  onChange={e => setFormData({ ...formData, sellingPrice: e.target.value })}
                  className="erp-input w-full font-mono font-bold px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                  placeholder="0.00"
                />
              </div>

              {/* MRP */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">MRP (₹)</label>
                <input
                  type="number"
                  step="any"
                  value={formData.mrp}
                  onChange={e => setFormData({ ...formData, mrp: e.target.value })}
                  className="erp-input w-full font-mono px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                  placeholder="0.00"
                />
              </div>

              {/* Current Stock */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('thStockQty')} *
                </label>
                <input
                  type="number"
                  required
                  value={formData.currentStock}
                  onChange={e => setFormData({ ...formData, currentStock: e.target.value })}
                  className="erp-input w-full font-mono px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                  placeholder="0"
                />
              </div>

              {/* Minimum Stock Alert Level */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {language === 'ta' ? 'குறைந்த இருப்பு எச்சரிக்கை வரம்பு' : 'Min Stock Alert Level'}
                </label>
                <input
                  type="number"
                  value={formData.minimumStock}
                  onChange={e => setFormData({ ...formData, minimumStock: e.target.value })}
                  className="erp-input w-full font-mono px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                  placeholder="5"
                />
              </div>

              {/* Unit */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Unit *</label>
                <select
                  value={formData.unit}
                  onChange={e => setFormData({ ...formData, unit: e.target.value })}
                  className="erp-input w-full px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                >
                  <option value="Pcs">Pcs (Pieces)</option>
                  <option value="Pkt">Pkt (Packet)</option>
                  <option value="Bag">Bag</option>
                  <option value="Bottle">Bottle</option>
                  <option value="Pouch">Pouch</option>
                  <option value="Kg">Kg (Kilogram)</option>
                  <option value="Jar">Jar</option>
                  <option value="Bar">Bar</option>
                </select>
              </div>

              {/* Expiry Date */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t('thExpiryDate')}
                </label>
                <input
                  type="date"
                  value={formData.expiryDate}
                  onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                  className="erp-input w-full px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700 text-xs font-semibold"
                />
              </div>

              {/* Supplier */}
              <div className="col-span-1 sm:col-span-2">
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Supplier *</label>
                <input
                  type="text"
                  required
                  value={formData.supplier}
                  onChange={e => setFormData({ ...formData, supplier: e.target.value })}
                  className="erp-input w-full px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                  placeholder="Supplier Company Name / Agent Name"
                />
              </div>

              {/* Dynamic computed status preview in modal */}
              <div className="col-span-1 sm:col-span-3 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg flex items-center justify-between gap-3 text-[11px]">
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Computed Status Preview:</span>
                </div>
                <div className="font-bold">
                  {renderStockBadge(Number(formData.currentStock || 0), Number(formData.minimumStock || 5))}
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="col-span-1 sm:col-span-3 flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)} 
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 hover:dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg font-bold transition-colors"
                >
                  {t('cancel')}
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-bold shadow-md transition-colors"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adjust Stock Qty Modal */}
      {showAdjustModal && adjustingProd && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xs bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-sm text-slate-855 dark:text-slate-100">
              Adjust Stock: {adjustingProd.name}
            </h3>
            <p className="text-slate-500 dark:text-slate-400">
              {t('thStockQty')}: <span className="font-mono font-bold text-slate-900 dark:text-white">{adjustingProd.currentStock} {adjustingProd.unit}</span>
            </p>

            <div className="space-y-2">
              <div>
                <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">Adjustment Qty (+ / -):</label>
                <input
                  type="number"
                  value={adjustQty}
                  onChange={e => setAdjustQty(e.target.value)}
                  className="erp-input w-full font-mono font-bold px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                />
              </div>

              <div>
                <label className="block font-bold mb-1 text-slate-700 dark:text-slate-300">Reason / Notes:</label>
                <select
                  value={adjustReason}
                  onChange={e => setAdjustReason(e.target.value)}
                  className="erp-input w-full px-3 py-2 border rounded-lg dark:bg-slate-800 dark:border-slate-700"
                >
                  <option value="Inventory Count Audit">Audit Count Adjustment</option>
                  <option value="Stock Damaged">Stock Damaged</option>
                  <option value="Stock Expired">Stock Expired</option>
                  <option value="Restocked Goods">Restocked Goods</option>
                  <option value="Return to Vendor">Return to Vendor</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button 
                onClick={() => setShowAdjustModal(false)} 
                className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded font-bold hover:bg-slate-200 transition-colors"
              >
                {t('cancel')}
              </button>
              <button 
                onClick={handleSaveAdjustment} 
                className="px-3 py-1.5 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 transition-colors"
              >
                {t('save')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save Success Confirmation Dialog Modal */}
      {showSuccessModal && savedProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="mx-auto bg-emerald-100 dark:bg-emerald-950/40 p-3 rounded-full w-12 h-12 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                ✅ Product Added Successfully
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                The product has been saved to the inventory.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl text-left text-xs space-y-2 border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between gap-4">
                <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wide flex-shrink-0">Product Name</span>
                <span className="font-bold text-slate-900 dark:text-white text-right">{savedProduct.name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wide flex-shrink-0">Category</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 text-right">{savedProduct.category}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wide flex-shrink-0">Selling Price</span>
                <span className="font-mono font-extrabold text-slate-955 dark:text-white text-right">₹{savedProduct.sellingPrice}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wide flex-shrink-0">Current Stock</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white text-right">{savedProduct.currentStock} {savedProduct.unit}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1.5">
              <button 
                onClick={() => {
                  setShowSuccessModal(false);
                  setSearch(savedProduct.name);
                }}
                className="w-full py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-bold shadow-md transition-colors text-xs"
              >
                View Product
              </button>
              <button 
                onClick={() => {
                  setShowSuccessModal(false);
                  handleOpenAdd();
                }}
                className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg font-bold transition-colors text-xs"
              >
                Add Another Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification Container */}
      {toast.visible && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3.5 rounded-xl shadow-xl border backdrop-blur-md transition-all duration-300 transform translate-y-0 animate-in fade-in slide-in-from-bottom-5 ${
          toast.type === 'success' 
            ? 'bg-emerald-50/95 dark:bg-emerald-950/95 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' 
            : 'bg-red-50/95 dark:bg-red-950/95 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800'
        }`}>
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4.5 h-4.5 text-red-600 dark:text-red-400 flex-shrink-0" />
          )}
          <span className="text-xs font-extrabold">{toast.message}</span>
        </div>
      )}
    </div>
  );
};
