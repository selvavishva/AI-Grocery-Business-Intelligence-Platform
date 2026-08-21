import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Barcode,
  Search,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Wallet,
  QrCode,
  User,
  CheckCircle,
  Zap,
  X,
  CreditCard,
  Keyboard
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

export const POSBilling = () => {
  const { products, customers, categories, sales, addSaleInvoice, storeProfile, t, language } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();

  // POS State
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchProd, setSearchProd] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [cart, setCart] = useState([]);
  const [discountAmount, setDiscountAmount] = useState(0);

  // Customer Autocomplete Search State
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustSuggestions, setShowCustSuggestions] = useState(false);

  // Payment Modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [cashGiven, setCashGiven] = useState(0);
  const [upiRef, setUpiRef] = useState('');
  const [splitCash, setSplitCash] = useState(0);
  const [splitUpi, setSplitUpi] = useState(0);

  // Form Validation & Warnings
  const [validationError, setValidationError] = useState('');
  const [highlightCustomer, setHighlightCustomer] = useState(false);
  const [highlightCash, setHighlightCash] = useState(false);

  const barcodeInputRef = useRef(null);
  const searchInputRef = useRef(null);

  // Load Drafts on Mount
  useEffect(() => {
    barcodeInputRef.current?.focus();

    const savedCart = localStorage.getItem('sl_pos_cart_draft');
    const savedCustomer = localStorage.getItem('sl_pos_cust_draft');

    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart draft', e);
      }
    }

    if (savedCustomer) {
      try {
        const parsed = JSON.parse(savedCustomer);
        const match = customers.find(c => c._id === parsed._id || c.id === parsed.id);
        if (match) setSelectedCustomer(match);
      } catch (e) {
        console.error('Failed to parse customer draft', e);
      }
    }
  }, [customers]);

  // Auto-save Drafts on Change & Register Global Reset Action
  useEffect(() => {
    window.resetOcrFormState = () => {
      setCart([]);
      setDiscountAmount(0);
      setSelectedCustomer(null);
      setCashGiven(0);
      setUpiRef('');
    };
    return () => {
      window.resetOcrFormState = null;
    };
  }, []);

  useEffect(() => {
    if (cart.length > 0) {
      localStorage.setItem('sl_pos_cart_draft', JSON.stringify(cart));
    } else {
      localStorage.removeItem('sl_pos_cart_draft');
    }
  }, [cart]);

  useEffect(() => {
    if (selectedCustomer) {
      localStorage.setItem('sl_pos_cust_draft', JSON.stringify(selectedCustomer));
    } else {
      localStorage.removeItem('sl_pos_cust_draft');
    }
  }, [selectedCustomer]);

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleGlobalKeys = (e) => {
      if (e.key === 'F2') {
        e.preventDefault();
        barcodeInputRef.current?.focus();
      } else if (e.key === 'F4') {
        e.preventDefault();
        navigate('/customers');
      } else if (e.key === 'Escape') {
        setShowPaymentModal(false);
        setShowCustSuggestions(false);
      }
    };

    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, [navigate]);

  // Dynamically compute recently sold items (Top 5 items)
  const recentlyUsedProducts = React.useMemo(() => {
    const counts = {};
    sales.forEach(sale => {
      if (sale.items) {
        sale.items.forEach(item => {
          counts[item.productId] = (counts[item.productId] || 0) + item.qty;
        });
      }
    });
    const sortedIds = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    return sortedIds
      .map(id => products.find(p => p._id === id || p.id === id))
      .filter(Boolean)
      .slice(0, 5);
  }, [sales, products]);

  // Barcode Submit
  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;

    const query = barcodeInput.trim().toLowerCase();
    const matched = products.find(p => 
      p.barcode === query || 
      p.sku.toLowerCase() === query ||
      p.name.toLowerCase() === query
    );
    
    if (matched) {
      addToCart(matched);
      setBarcodeInput('');
    } else {
      alert(`${language === 'ta' ? 'பொருள் கிடைக்கவில்லை' : 'No product found matching code'} "${barcodeInput}"`);
    }
  };

  const addToCart = (product) => {
    if (product.currentStock <= 0) {
      alert(`⚠️ ${product.name} ${language === 'ta' ? 'கையிருப்பில் இல்லை!' : 'is Out of Stock!'}`);
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.productId === product._id || item.productId === product.id);
      if (existing) {
        if (existing.qty >= product.currentStock) {
          alert(`Stock limit reached (${product.currentStock})`);
          return prev;
        }
        return prev.map(item => (item.productId === product._id || item.productId === product.id) ? { ...item, qty: item.qty + 1, total: (item.qty + 1) * item.price } : item);
      }
      return [...prev, {
        productId: product._id || product.id,
        productName: product.name,
        price: product.sellingPrice,
        qty: 1,
        total: product.sellingPrice,
        unit: product.unit
      }];
    });
  };

  const updateQty = (productId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.productId === productId) {
        const newQty = item.qty + delta;
        const prod = products.find(p => p._id === productId || p.id === productId);
        if (newQty > (prod?.currentStock || 999)) return item;
        if (newQty <= 0) return null;
        return { ...item, qty: newQty, total: newQty * item.price };
      }
      return item;
    }).filter(Boolean));
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const subtotal = cart.reduce((acc, item) => acc + item.total, 0);
  const grandTotal = Math.max(0, Math.round(subtotal - discountAmount));

  // Search filter
  const filteredProducts = products.filter(p => {
    const matchesCat = selectedCategory === 'ALL' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchProd.toLowerCase()) || 
                          (p.barcode && p.barcode.includes(searchProd)) || 
                          p.sku.toLowerCase().includes(searchProd.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Handle keyboard submit on product search
  const handleProductSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (filteredProducts.length === 1) {
        addToCart(filteredProducts[0]);
        setSearchProd('');
      }
    }
  };

  // Filter customer suggestions
  const matchedCustomers = customerSearch.trim() === '' ? [] :
    customers.filter(c => 
      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.phone.includes(customerSearch)
    );

  const handleSelectCustomer = (cust) => {
    setSelectedCustomer(cust);
    setCustomerSearch('');
    setShowCustSuggestions(false);
    setValidationError('');
    setHighlightCustomer(false);
  };

  const handleFinalizeBill = () => {
    setValidationError('');
    setHighlightCustomer(false);
    setHighlightCash(false);

    if (cart.length === 0) return;

    const paidVal = paymentMode === 'Cash' ? Math.min(grandTotal, Number(cashGiven) || grandTotal) :
      paymentMode === 'Split' ? (Number(splitCash) + Number(splitUpi)) : grandTotal;

    const balanceVal = Math.max(0, grandTotal - paidVal);

    // Business validation rule check:
    // If balance (kadam/credit) exists, a valid customer is REQUIRED.
    if (balanceVal > 0 && !selectedCustomer) {
      setValidationError(
        language === 'ta' 
          ? '⚠️ கடன் பில் போடுவதற்கு வாடிக்கையாளரைத் தேர்ந்தெடுக்க வேண்டும்!' 
          : '⚠️ Please select a customer to record credit sales (Khata).'
      );
      setHighlightCustomer(true);
      return;
    }

    // Cash verification check: Walk-in customers cannot pay less than total
    if (balanceVal > 0 && !selectedCustomer) {
      setValidationError(
        language === 'ta' 
          ? '⚠️ சில்லறை வாடிக்கையாளர் பில்க்கு முழு பணம் செலுத்த வேண்டும்!' 
          : '⚠️ Walk-in customers must pay full balance.'
      );
      setHighlightCash(true);
      return;
    }

    const salePayload = {
      customerId: selectedCustomer?._id || selectedCustomer?.id || null,
      customerName: selectedCustomer?.name || (language === 'ta' ? 'நேரடி வாடிக்கையாளர்' : 'Walk-in Customer'),
      customerPhone: selectedCustomer?.phone || '',
      items: cart,
      subtotal,
      gstAmount: 0,
      discount: discountAmount,
      grandTotal,
      paidAmount: paidVal,
      balanceAmount: balanceVal,
      paymentMode,
      paymentDetails: { mode: paymentMode, ref: upiRef, splitCash, splitUpi },
      status: balanceVal === 0 ? 'Paid' : paidVal > 0 ? 'Partial' : 'Pending',
      date: todayStr
    };

    addSaleInvoice(salePayload, user);
    
    // Clear drafts
    localStorage.removeItem('sl_pos_cart_draft');
    localStorage.removeItem('sl_pos_cust_draft');

    setCart([]);
    setDiscountAmount(0);
    setSelectedCustomer(null);
    setShowPaymentModal(false);
    setCashGiven(0);
    setUpiRef('');
  };

  return (
    <div className="min-h-screen lg:h-[calc(100vh-100px)] flex flex-col lg:flex-row gap-4 text-xs font-semibold">
      {/* LEFT COLUMN: Catalog and Search (60%) */}
      <div className="w-full lg:w-7/12 flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 overflow-visible lg:overflow-hidden shadow-sm">
        
        {/* Hotkeys Notice */}
        <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-950 p-2 rounded-xl border border-slate-100 dark:border-slate-800 text-[10px] text-slate-500 font-bold">
          <div className="flex items-center gap-1.5">
            <Keyboard className="w-4 h-4 text-brand-600" />
            <span>{language === 'ta' ? 'விரைவு விசைகள்:' : 'Keyboard Shortcuts:'}</span>
          </div>
          <div className="flex gap-2">
            <span><kbd className="bg-white dark:bg-slate-800 px-1 border rounded">F2</kbd> {language === 'ta' ? 'பார்கோடு தேட' : 'Focus Barcode'}</span>
            <span><kbd className="bg-white dark:bg-slate-800 px-1 border rounded">F4</kbd> {language === 'ta' ? 'வாடிக்கையாளர் கணக்கு' : 'Khata List'}</span>
            <span><kbd className="bg-white dark:bg-slate-800 px-1 border rounded">Esc</kbd> {language === 'ta' ? 'மூட' : 'Close Modal'}</span>
          </div>
        </div>

        {/* Inputs row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Barcode Search */}
          <form onSubmit={handleBarcodeSubmit}>
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 border rounded-xl px-3 py-2">
              <Barcode className="w-4.5 h-4.5 text-brand-600 shrink-0" />
              <input
                ref={barcodeInputRef}
                type="text"
                placeholder={language === 'ta' ? 'பார்கோடு ஸ்கேன் / SKU குறியீடு (F2)' : 'Scan Barcode / Enter SKU (F2)'}
                value={barcodeInput}
                onChange={e => setBarcodeInput(e.target.value)}
                className="bg-transparent font-bold focus:outline-none w-full text-xs"
              />
            </div>
          </form>

          {/* Product search & suggest */}
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 border rounded-xl px-3 py-2">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder={language === 'ta' ? 'பொருள் பெயர் தட்டச்சு செய்க...' : 'Type product name to search...'}
              value={searchProd}
              onChange={e => setSearchProd(e.target.value)}
              onKeyDown={handleProductSearchKeyDown}
              className="bg-transparent text-slate-800 dark:text-slate-100 focus:outline-none w-full text-xs"
            />
            {searchProd && (
              <button onClick={() => setSearchProd('')} className="text-slate-400">✕</button>
            )}
          </div>
        </div>

        {/* Recently Used Items (Quick-add pills) */}
        {recentlyUsedProducts.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 py-1">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase mr-1">
              {language === 'ta' ? 'அடிக்கடி விற்றவை:' : 'Recently Sold:'}
            </span>
            {recentlyUsedProducts.map(p => (
              <button
                key={p._id || p.id}
                onClick={() => addToCart(p)}
                className="px-2.5 py-1 text-[10px] rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-slate-700 border text-slate-600 dark:text-slate-300 font-bold transition-all duration-100"
              >
                + {p.name.split(' ')[0]}
              </button>
            ))}
          </div>
        )}

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 border-b border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-xl font-black whitespace-nowrap transition-all duration-150 ${selectedCategory === 'ALL' ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
          >
            {language === 'ta' ? 'அனைத்து பொருட்கள்' : 'All Products'}
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-black whitespace-nowrap transition-all duration-150 ${selectedCategory === cat ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Catalog Grid */}
        <div className="flex-1 min-h-[250px] max-h-[320px] lg:max-h-none overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2.5 pr-1">
          {filteredProducts.map(p => {
            const isLow = p.currentStock <= p.minimumStock;
            return (
              <button
                key={p._id || p.id}
                onClick={() => addToCart(p)}
                className="p-3 bg-slate-50 dark:bg-slate-900 border hover:border-brand-500 hover:shadow-md dark:border-slate-800 rounded-xl text-left flex flex-col justify-between transition-all duration-150 group"
              >
                <div>
                  <span className="text-[9px] font-black uppercase text-brand-600 tracking-wider block">{p.category}</span>
                  <h4 className="font-extrabold text-slate-800 dark:text-slate-100 line-clamp-2 mt-0.5 group-hover:text-brand-600 transition-colors">
                    {p.name}
                  </h4>
                </div>

                <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-200/50 dark:border-slate-800/50 w-full">
                  <span className="font-mono font-black text-slate-900 dark:text-white text-sm">₹{p.sellingPrice}</span>
                  <span className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded-lg ${isLow ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'}`}>
                    {p.currentStock} {p.unit}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT COLUMN: Cart and Customer (40%) */}
      <div className="w-full lg:w-5/12 flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        
        {/* Customer Auto-suggest search box */}
        <div className="relative space-y-1">
          <label className="block text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">{language === 'ta' ? 'வாடிக்கையாளர் கணக்கு (Khata):' : 'Select Customer (Khata):'}</label>
          
          {selectedCustomer ? (
            <div className={`flex items-center justify-between p-2.5 rounded-xl border bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 ${highlightCustomer ? 'animate-pulse ring-2 ring-red-500' : ''}`}>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-600" />
                <div>
                  <p className="font-black text-slate-800 dark:text-slate-100">{selectedCustomer.name}</p>
                  <p className="text-[10px] text-slate-500 font-bold">Dues: ₹{selectedCustomer.pendingAmount || 0} • {selectedCustomer.phone}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedCustomer(null)}
                className="p-1 rounded-full hover:bg-emerald-100 dark:hover:bg-emerald-900 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className={`flex items-center gap-2 bg-slate-100 dark:bg-slate-800 border rounded-xl px-3 py-2 ${highlightCustomer ? 'ring-2 ring-red-500 border-red-500 animate-shake' : ''}`}>
              <User className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder={language === 'ta' ? 'வாடிக்கையாளர் பெயர் அல்லது மொபைல் எண்...' : 'Type customer name or phone to filter...'}
                value={customerSearch}
                onChange={e => {
                  setCustomerSearch(e.target.value);
                  setShowCustSuggestions(true);
                }}
                onFocus={() => setShowCustSuggestions(true)}
                className="bg-transparent font-bold focus:outline-none w-full text-xs text-slate-800 dark:text-white"
              />
              {customerSearch && (
                <button onClick={() => setCustomerSearch('')} className="text-slate-400">✕</button>
              )}
            </div>
          )}

          {/* Autocomplete suggestions box */}
          {showCustSuggestions && matchedCustomers.length > 0 && (
            <div className="absolute left-0 right-0 z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl mt-1 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
              {matchedCustomers.map(cust => (
                <button
                  key={cust._id || cust.id}
                  onClick={() => handleSelectCustomer(cust)}
                  className="w-full text-left p-3 hover:bg-slate-100 dark:hover:bg-slate-800 flex justify-between items-center"
                >
                  <div>
                    <p className="font-extrabold text-slate-950 dark:text-white">{cust.name}</p>
                    <p className="text-[10px] text-slate-500 font-bold">{cust.phone}</p>
                  </div>
                  <span className="text-[10px] font-black text-rose-500">Khata: ₹{cust.pendingAmount || 0}</span>
                </button>
              ))}
            </div>
          )}
          {highlightCustomer && (
            <p className="text-[10px] text-red-500 font-extrabold block animate-pulse">
              {language === 'ta' ? '*கடனுக்கு விற்க வாடிக்கையாளர் பெயர் கட்டாயம்!' : '*Customer selection is required for credit billing!'}
            </p>
          )}
        </div>

        {/* Cart items */}
        <div className="flex-1 max-h-[300px] lg:max-h-none overflow-y-auto space-y-2 pr-1 border-t border-b border-slate-100 dark:border-slate-800 py-2">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-8 text-center space-y-2">
              <ShoppingCart className="w-12 h-12 text-slate-300" />
              <p className="font-bold whitespace-pre-line leading-relaxed">
                {language === 'ta' ? 'பொருட்கள் எதுவும் சேர்க்கப்படவில்லை.\nபொருட்களை கிளிக் செய்து சேர்க்கவும்.' : 'No items added.\nSelect products from left to bill.'}
              </p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.productId} className="flex items-center justify-between p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-slate-300">
                <div className="flex-1 pr-2">
                  <h5 className="font-black text-slate-800 dark:text-slate-100 truncate text-[11.5px]">{item.productName}</h5>
                  <span className="text-[10px] text-slate-400 font-bold">₹{item.price} × {item.qty} {item.unit}</span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center border rounded-lg bg-white dark:bg-slate-950">
                    <button onClick={() => updateQty(item.productId, -1)} className="px-2 py-1 font-extrabold text-slate-500 hover:bg-slate-100 rounded-l-lg"><Minus className="w-3 h-3" /></button>
                    <span className="px-2.5 font-mono font-black">{item.qty}</span>
                    <button onClick={() => updateQty(item.productId, 1)} className="px-2 py-1 font-extrabold text-slate-500 hover:bg-slate-100 rounded-r-lg"><Plus className="w-3 h-3" /></button>
                  </div>
                  <span className="font-mono font-black w-14 text-right">₹{item.total}</span>
                  <button onClick={() => removeFromCart(item.productId)} className="text-rose-500 hover:text-rose-700"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals & Quick Pay actions */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border space-y-3">
          <div className="flex justify-between font-black text-lg border-b pb-2">
            <span>{t('total')}</span>
            <span className="font-mono text-emerald-700 dark:text-emerald-400">₹{grandTotal}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => { setPaymentMode('Cash'); setShowPaymentModal(true); }}
              disabled={cart.length === 0}
              className="py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-700/10 disabled:opacity-50"
            >
              <Wallet className="w-4 h-4" /> {t('todayCash')}
            </button>
            <button
              onClick={() => { setPaymentMode('UPI'); setShowPaymentModal(true); }}
              disabled={cart.length === 0}
              className="py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold flex items-center justify-center gap-1.5 shadow-md shadow-brand-600/10 disabled:opacity-50"
            >
              <QrCode className="w-4 h-4" /> {t('todayUPI')}
            </button>
          </div>
        </div>
      </div>

      {/* CHECKOUT/PAYMENT MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs font-semibold">
            <div className="flex justify-between items-center border-b pb-2.5">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Zap className="w-4.5 h-4.5 text-emerald-600" /> 
                {language === 'ta' ? 'பில் கணக்கு உறுதி செய்தல்' : 'Confirm Sale Invoice'}
              </h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="text-center py-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-black text-slate-500">{t('thGrandTotal')}</span>
              <p className="text-3xl font-mono font-black text-emerald-700 dark:text-emerald-400 mt-1">₹{grandTotal}</p>
            </div>

            {/* Validation warning */}
            {validationError && (
              <div className="p-2.5 rounded-lg bg-red-50 text-red-600 text-[10.5px] font-extrabold border border-red-200 animate-pulse">
                {validationError}
              </div>
            )}

            {/* Select Payment Mode */}
            <div className="space-y-1">
              <label className="block text-slate-400 text-[10px] uppercase font-bold">{language === 'ta' ? 'பணம் செலுத்திய முறை:' : 'Payment Mode:'}</label>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {['Cash', 'UPI', 'Split'].map(mode => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setPaymentMode(mode);
                      setValidationError('');
                    }}
                    className={`py-2 rounded-lg font-black transition-all ${paymentMode === mode ? 'bg-brand-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'}`}
                  >
                    {mode === 'Cash' ? t('todayCash') : mode === 'UPI' ? t('todayUPI') : 'Split (இரண்டும்)'}
                  </button>
                ))}
              </div>
            </div>

            {/* Fields according to Payment Mode */}
            {paymentMode === 'Cash' && (
              <div className="space-y-1">
                <label className="block text-slate-500">{language === 'ta' ? 'வாடிக்கையாளர் கொடுத்த ரொக்கம் (₹):' : 'Cash Received (₹):'}</label>
                <input
                  type="number"
                  placeholder={`e.g. ${grandTotal}`}
                  value={cashGiven || ''}
                  onChange={e => {
                    setCashGiven(e.target.value);
                    setValidationError('');
                  }}
                  className={`w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 font-mono focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs ${highlightCash ? 'border-red-500 ring-2 ring-red-500' : ''}`}
                />
                {Number(cashGiven) > grandTotal && (
                  <div className="flex justify-between text-[11px] text-blue-600 dark:text-blue-400 font-extrabold pt-1">
                    <span>{language === 'ta' ? 'மீதி சில்லறை கொடுக்க வேண்டியது:' : 'Change to Return:'}</span>
                    <span>₹{Number(cashGiven) - grandTotal}</span>
                  </div>
                )}
              </div>
            )}

            {paymentMode === 'UPI' && (
              <div className="space-y-1">
                <label className="block text-slate-500">{language === 'ta' ? 'பரிவர்த்தனை குறிப்பு எண் (Trans ID):' : 'UPI Transaction Reference (Optional):'}</label>
                <input
                  type="text"
                  placeholder="e.g. GPAY-99881122"
                  value={upiRef}
                  onChange={e => setUpiRef(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 font-mono focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs"
                />
              </div>
            )}

            {paymentMode === 'Split' && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-slate-500">{language === 'ta' ? 'ரொக்கம் (Cash):' : 'Cash Amt:'}</label>
                    <input
                      type="number"
                      placeholder="Cash amount"
                      value={splitCash || ''}
                      onChange={e => setSplitCash(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2 focus:outline-none font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-slate-500">{language === 'ta' ? 'ஆன்லைன் (UPI):' : 'UPI Amt:'}</label>
                    <input
                      type="number"
                      placeholder="UPI amount"
                      value={splitUpi || ''}
                      onChange={e => setSplitUpi(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2 focus:outline-none font-mono text-xs"
                    />
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 font-extrabold flex justify-between">
                  <span>Total Split: ₹{Number(splitCash) + Number(splitUpi)}</span>
                  {Number(splitCash) + Number(splitUpi) !== grandTotal && (
                    <span className="text-red-500">{language === 'ta' ? '*விற்பனை தொகைக்கு சரியாக பிரிக்கவும்' : '*Must equal total bill'}</span>
                  )}
                </div>
              </div>
            )}

            {/* Customer Khata summary warning if balance exists */}
            {selectedCustomer && (grandTotal - (paymentMode === 'Cash' ? Math.min(grandTotal, cashGiven || grandTotal) : paymentMode === 'Split' ? (Number(splitCash) + Number(splitUpi)) : grandTotal)) > 0 && (
              <div className="p-2.5 rounded-lg bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-200">
                ⚠️ ₹{grandTotal - (paymentMode === 'Cash' ? Math.min(grandTotal, cashGiven || grandTotal) : paymentMode === 'Split' ? (Number(splitCash) + Number(splitUpi)) : grandTotal)} {language === 'ta' ? 'தொகை வாடிக்கையாளர் கடன் கணக்கில் (Khata) சேர்க்கப்படும்.' : 'will be recorded as customer outstanding debt.'}
              </div>
            )}

            {/* Confirm buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="py-2.5 rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-black"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={handleFinalizeBill}
                className="py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black shadow-md shadow-emerald-700/10"
              >
                ✓ {language === 'ta' ? 'பில் போடு' : 'Confirm Sale'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
