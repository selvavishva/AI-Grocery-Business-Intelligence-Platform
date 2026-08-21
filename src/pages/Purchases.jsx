import React, { useState, useEffect, useRef } from 'react';
import {
  Truck,
  Plus,
  Search,
  Building2,
  Trash2,
  X,
  Keyboard,
  Barcode,
  FolderOpen
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

export const Purchases = () => {
  const { purchases, vendors, products, addPurchaseInvoice, t, language } = useStore();
  const { user } = useAuth();

  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [purchaseItems, setPurchaseItems] = useState([]);
  const [discountVal, setDiscountVal] = useState(0);
  const [paidVal, setPaidVal] = useState(0);

  // Selected Item Temp
  const [selectedProdId, setSelectedProdId] = useState('');
  const [itemQty, setItemQty] = useState(1);
  const [itemCost, setItemCost] = useState(0);

  // Autocomplete / Search states
  const [vendorSearch, setVendorSearch] = useState('');
  const [showVendorSuggest, setShowVendorSuggest] = useState(false);

  const [productSearch, setProductSearch] = useState('');
  const [showProductSuggest, setShowProductSuggest] = useState(false);

  // Validation Warnings
  const [validationError, setValidationError] = useState('');
  const [highlightVendor, setHighlightVendor] = useState(false);
  const [highlightItem, setHighlightItem] = useState(false);

  const productSearchRef = useRef(null);

  // Load Draft from LocalStorage when modal opens
  useEffect(() => {
    if (showAddModal) {
      const savedDraft = localStorage.getItem('sl_purchase_draft');
      if (savedDraft) {
        try {
          const draft = JSON.parse(savedDraft);
          setInvoiceNumber(draft.invoiceNumber || '');
          setSelectedVendorId(draft.selectedVendorId || '');
          setPurchaseItems(draft.purchaseItems || []);
          setDiscountVal(draft.discountVal || 0);
          setPaidVal(draft.paidVal || 0);

          // Find vendor details to set search bar
          if (draft.selectedVendorId) {
            const v = vendors.find(vend => vend._id === draft.selectedVendorId || vend.id === draft.selectedVendorId);
            if (v) setVendorSearch(v.name);
          }
        } catch (e) {
          console.error('Failed to parse purchase draft', e);
        }
      }
    }
  }, [showAddModal, vendors]);

  // Auto-save draft on form state changes
  useEffect(() => {
    if (showAddModal) {
      const draft = {
        invoiceNumber,
        selectedVendorId,
        purchaseItems,
        discountVal,
        paidVal
      };
      localStorage.setItem('sl_purchase_draft', JSON.stringify(draft));
    }
  }, [invoiceNumber, selectedVendorId, purchaseItems, discountVal, paidVal, showAddModal]);

  // Keyboard Event Listeners for Modal
  useEffect(() => {
    const handleKeys = (e) => {
      if (e.key === 'Escape' && showAddModal) {
        setShowAddModal(false);
      }
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [showAddModal]);

  const handleAddItem = () => {
    setHighlightItem(false);
    setValidationError('');

    if (!selectedProdId) {
      setHighlightItem(true);
      setValidationError(
        language === 'ta' 
          ? '⚠️ சேர்க்க ஒரு பொருளைத் தேர்ந்தெடுக்கவும்!' 
          : '⚠️ Please select a product item to add!'
      );
      return;
    }
    const prod = products.find(p => p._id === selectedProdId || p.id === selectedProdId);
    if (!prod) return;

    const qty = Number(itemQty) || 1;
    const cost = Number(itemCost) || prod.purchasePrice;

    setPurchaseItems(prev => [...prev, {
      productId: prod._id || prod.id,
      productName: prod.name,
      qty,
      price: cost,
      total: qty * cost
    }]);

    // Reset temp inputs
    setSelectedProdId('');
    setProductSearch('');
    setItemQty(1);
    setItemCost(0);
  };

  const handleRemoveItem = (idx) => {
    setPurchaseItems(prev => prev.filter((_, i) => i !== idx));
  };

  const subtotal = purchaseItems.reduce((acc, item) => acc + item.total, 0);
  const grandTotal = Math.max(0, subtotal - discountVal);
  const balanceAmount = Math.max(0, grandTotal - paidVal);

  const handleSavePurchase = (e) => {
    e.preventDefault();
    setValidationError('');
    setHighlightVendor(false);

    if (!selectedVendorId) {
      setHighlightVendor(true);
      setValidationError(
        language === 'ta' 
          ? '⚠️ சப்ளையரைத் தேர்ந்தெடுக்க வேண்டும்!' 
          : '⚠️ Supplier/Vendor is required!'
      );
      return;
    }

    if (purchaseItems.length === 0) {
      setValidationError(
        language === 'ta' 
          ? '⚠️ பில்லில் குறைந்தது ஒரு பொருளையாவது சேர்க்கவும்!' 
          : '⚠️ Please add at least one product item to the purchase register!'
      );
      return;
    }

    const vendorObj = vendors.find(v => v._id === selectedVendorId || v.id === selectedVendorId);
    const invoiceNum = invoiceNumber.trim() || `PUR-${Math.floor(1000 + Math.random() * 9000)}`;

    // Duplicate Check: Same supplier, same invoice number
    const isDuplicate = purchases.some(p => 
      p.vendorId === selectedVendorId && 
      p.invoiceNumber.toLowerCase() === invoiceNum.toLowerCase()
    );

    if (isDuplicate) {
      setValidationError(
        language === 'ta' 
          ? `⚠️ இந்த சப்ளையரிடம் இருந்து பில் எண் "${invoiceNum}" ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது!` 
          : `⚠️ Bill number "${invoiceNum}" has already been entered for this supplier!`
      );
      return;
    }

    const purchasePayload = {
      invoiceNumber: invoiceNum,
      vendorId: selectedVendorId,
      vendorName: vendorObj?.name || (language === 'ta' ? 'பொது சப்ளையர்' : 'General Vendor'),
      items: purchaseItems,
      subtotal,
      gstAmount: 0,
      discount: discountVal,
      grandTotal,
      paidAmount: paidVal,
      balanceAmount,
      status: balanceAmount === 0 ? 'Paid' : paidVal > 0 ? 'Partial' : 'Pending',
      notes: '',
      date: new Date().toISOString().split('T')[0]
    };

    addPurchaseInvoice(purchasePayload, user);
    
    // Clear draft
    localStorage.removeItem('sl_purchase_draft');

    setShowAddModal(false);
    setPurchaseItems([]);
    setInvoiceNumber('');
    setSelectedVendorId('');
    setVendorSearch('');
    setPaidVal(0);
    setDiscountVal(0);
  };

  // Autocomplete calculations
  const matchedVendors = vendorSearch.trim() === '' ? [] :
    vendors.filter(v => v.name.toLowerCase().includes(vendorSearch.toLowerCase()));

  const matchedProducts = productSearch.trim() === '' ? [] :
    products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.sku.toLowerCase().includes(productSearch.toLowerCase()));

  const handleSelectVendor = (v) => {
    setSelectedVendorId(v._id || v.id);
    setVendorSearch(v.name);
    setShowVendorSuggest(false);
    setValidationError('');
    setHighlightVendor(false);
  };

  const handleSelectProduct = (p) => {
    setSelectedProdId(p._id || p.id);
    setProductSearch(p.name);
    setItemCost(p.purchasePrice);
    setShowProductSuggest(false);
    setValidationError('');
    setHighlightItem(false);
  };

  // Top 3 suppliers for quick select
  const topVendors = vendors.slice(0, 3);

  return (
    <div className="space-y-4 text-xs font-semibold">
      {/* Page Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2 uppercase tracking-wide">
            <Truck className="w-5.5 h-5.5 text-brand-600" /> {t('navPurchases')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">
            {language === 'ta' ? 'இன்றைய மொத்த கொள்முதல்:' : "Today's Total Purchases:"} <strong className="text-purple-600 font-mono text-sm">₹{purchases.filter(p=>p.date===new Date().toISOString().split('T')[0]).reduce((a,b)=>a+b.grandTotal,0).toLocaleString()}</strong>
          </p>
        </div>

        <button
          onClick={() => { setShowAddModal(true); setPurchaseItems([]); }}
          className="px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold flex items-center gap-1.5 shadow-md shadow-brand-600/10"
        >
          <Plus className="w-4.5 h-4.5" /> {language === 'ta' ? '+ புதிய கொள்முதல் பதிவு' : '+ Record Purchase Invoice'}
        </button>
      </div>

      {/* Purchases Data Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase text-slate-500 tracking-wider">
                <th className="p-3.5 font-extrabold">{t('thBillNo')}</th>
                <th className="p-3.5 font-extrabold">{t('date')}</th>
                <th className="p-3.5 font-extrabold">{t('thVendorName')}</th>
                <th className="p-3.5 font-extrabold">{language === 'ta' ? 'உருப்படிகள் எண்ணிக்கை' : 'Items'}</th>
                <th className="p-3.5 font-extrabold text-right">{t('thGrandTotal')}</th>
                <th className="p-3.5 font-extrabold text-right">{t('thPaidAmount')}</th>
                <th className="p-3.5 font-extrabold text-right">{t('thBalanceAmount')}</th>
                <th className="p-3.5 font-extrabold text-center">{t('actions')}</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {purchases.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-400 font-bold">
                    {language === 'ta' ? 'கொள்முதல் பதிவுகள் எதுவும் இல்லை.' : 'No purchases found.'}
                  </td>
                </tr>
              ) : (
                purchases.map(p => (
                  <tr key={p._id || p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-3.5 font-black text-brand-600 font-mono">{p.invoiceNumber}</td>
                    <td className="p-3.5 text-slate-600 dark:text-slate-400 font-mono">{p.date}</td>
                    <td className="p-3.5 font-black text-slate-900 dark:text-white">{p.vendorName}</td>
                    <td className="p-3.5 text-slate-500 font-bold">{p.items?.length || 0} {language === 'ta' ? 'பொருட்கள்' : 'items'}</td>
                    <td className="p-3.5 text-right font-mono font-black text-slate-950 dark:text-white">₹{p.grandTotal}</td>
                    <td className="p-3.5 text-right font-mono text-emerald-600 font-black">₹{p.paidAmount}</td>
                    <td className="p-3.5 text-right font-mono text-rose-600 font-black">₹{p.balanceAmount}</td>
                    <td className="p-3.5 text-center">
                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase ${p.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        {p.status === 'Paid' ? t('statusPaid') : t('statusPending')}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECORD PURCHASE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            
            {/* Header */}
            <div className="flex justify-between items-center border-b pb-3 border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Truck className="w-5 h-5 text-brand-600" />
                {language === 'ta' ? 'புதிய கொள்முதல் பில் பதிவு' : 'Record Inward Purchase Invoice'}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {/* Error alerts */}
            {validationError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 font-extrabold text-[10.5px] animate-pulse">
                {validationError}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSavePurchase} className="space-y-4">
              
              {/* Draft auto-save indicator */}
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-extrabold bg-slate-50 dark:bg-slate-950 p-2 rounded-lg">
                <FolderOpen className="w-4 h-4 text-emerald-600" />
                <span>{language === 'ta' ? 'படிவம் தற்காலிகமாக சேமிக்கப்பட்டுள்ளது (Auto-Saved draft).' : 'Draft auto-saved continuously.'}</span>
              </div>

              {/* Vendor & Invoice Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                {/* Vendor Search Input (Autocomplete) */}
                <div className="relative space-y-1">
                  <label className="block text-slate-500">{language === 'ta' ? 'சப்ளையர் பெயர் (Vendor): *' : 'Supplier Name: *'}</label>
                  <div className={`flex items-center gap-2 bg-slate-100 dark:bg-slate-800 border rounded-xl px-2.5 py-2 ${highlightVendor ? 'border-red-500 ring-2 ring-red-500' : ''}`}>
                    <Building2 className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder={language === 'ta' ? 'சப்ளையர் பெயர் தட்டச்சு செய்க...' : 'Type supplier name...'}
                      value={vendorSearch}
                      onChange={e => {
                        setVendorSearch(e.target.value);
                        setShowVendorSuggest(true);
                      }}
                      onFocus={() => setShowVendorSuggest(true)}
                      className="bg-transparent focus:outline-none w-full text-xs font-bold"
                    />
                  </div>

                  {/* Top quick vendors shortcuts */}
                  {!vendorSearch && topVendors.length > 0 && (
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {topVendors.map(v => (
                        <button
                          key={v._id || v.id}
                          type="button"
                          onClick={() => handleSelectVendor(v)}
                          className="px-1.5 py-0.5 text-[8.5px] rounded bg-slate-100 dark:bg-slate-800 border text-slate-500 font-bold"
                        >
                          {v.name}
                        </button>
                      ))}
                    </div>
                  )}

                  {showVendorSuggest && matchedVendors.length > 0 && (
                    <div className="absolute left-0 right-0 z-30 bg-white dark:bg-slate-900 border rounded-xl shadow-xl mt-1 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                      {matchedVendors.map(v => (
                        <button
                          key={v._id || v.id}
                          type="button"
                          onClick={() => handleSelectVendor(v)}
                          className="w-full text-left p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {v.name} - {v.phone}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bill / Invoice Number */}
                <div className="space-y-1">
                  <label className="block text-slate-500">{language === 'ta' ? 'சப்ளையர் பில் எண் (Bill No):' : 'Invoice Bill Number:'}</label>
                  <input
                    type="text"
                    placeholder="e.g. GST-10029"
                    value={invoiceNumber}
                    onChange={e => setInvoiceNumber(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 font-mono focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs"
                  />
                  <p className="text-[9px] text-slate-400 mt-0.5">{language === 'ta' ? 'விநியோகஸ்தர் பில்லில் உள்ள எண்' : 'Type original supplier invoice code'}</p>
                </div>
              </div>

              {/* Add Item row */}
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                <span className="font-extrabold text-slate-700 dark:text-slate-300 block">{language === 'ta' ? 'பொருள் மற்றும் கொள்முதல் விலை சேர்க்க:' : 'Add Items & Cost:'}</span>
                
                <div className="grid grid-cols-12 gap-2 items-center">
                  
                  {/* Product Search (Autocomplete) */}
                  <div className="col-span-6 relative">
                    <input
                      ref={productSearchRef}
                      type="text"
                      placeholder={language === 'ta' ? 'பொருள் பெயர் தட்டச்சு செய்க...' : 'Type item name...'}
                      value={productSearch}
                      onChange={e => {
                        setProductSearch(e.target.value);
                        setShowProductSuggest(true);
                      }}
                      onFocus={() => setShowProductSuggest(true)}
                      className={`w-full bg-white dark:bg-slate-900 border rounded-xl p-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-600 font-bold ${highlightItem ? 'border-red-500' : ''}`}
                    />

                    {showProductSuggest && matchedProducts.length > 0 && (
                      <div className="absolute left-0 right-0 z-30 bg-white dark:bg-slate-900 border rounded-xl shadow-xl mt-1 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 max-h-36 overflow-y-auto">
                        {matchedProducts.map(p => (
                          <button
                            key={p._id || p.id}
                            type="button"
                            onClick={() => handleSelectProduct(p)}
                            className="w-full text-left p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            {p.name} (SKU: {p.sku})
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quantity input */}
                  <input
                    type="number"
                    placeholder="Qty"
                    value={itemQty}
                    onChange={e => setItemQty(e.target.value)}
                    className="col-span-2 bg-white dark:bg-slate-900 border rounded-xl p-2 font-mono text-center focus:outline-none focus:ring-1 focus:ring-brand-600"
                  />

                  {/* Cost Price input */}
                  <input
                    type="number"
                    placeholder="Cost ₹"
                    value={itemCost}
                    onChange={e => setItemCost(e.target.value)}
                    className="col-span-2 bg-white dark:bg-slate-900 border rounded-xl p-2 font-mono text-center focus:outline-none focus:ring-1 focus:ring-brand-600"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddItem();
                      }
                    }}
                  />

                  {/* Add button */}
                  <button 
                    type="button" 
                    onClick={handleAddItem} 
                    className="col-span-2 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* Purchase items table */}
              <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-x-auto max-h-32 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-950 font-bold border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="p-2">{t('thItemName')}</th>
                      <th className="p-2 text-center">Qty</th>
                      <th className="p-2 text-right">{t('thPurchaseRate')}</th>
                      <th className="p-2 text-right">{t('total')}</th>
                      <th className="p-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
                    {purchaseItems.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-4 text-center text-slate-400 font-bold">
                          {language === 'ta' ? 'சரக்கு பட்டியல் காலியாக உள்ளது' : 'No items added in invoice list.'}
                        </td>
                      </tr>
                    ) : (
                      purchaseItems.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                          <td className="p-2 font-black">{item.productName}</td>
                          <td className="p-2 text-center font-mono font-bold">{item.qty}</td>
                          <td className="p-2 text-right font-mono font-bold">₹{item.price}</td>
                          <td className="p-2 text-right font-mono font-black">₹{item.total}</td>
                          <td className="p-2 text-center">
                            <button type="button" onClick={() => handleRemoveItem(idx)} className="text-rose-500 hover:text-rose-700"><Trash2 className="w-3.5 h-3.5" /></button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Paid and Dues calculations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 items-center">
                <div className="space-y-1">
                  <label className="block text-slate-500 font-bold">{language === 'ta' ? 'சரக்குக்கு செலுத்திய தொகை (Paid ₹):' : 'Amount Paid to Vendor (₹):'}</label>
                  <input
                    type="number"
                    value={paidVal || ''}
                    onChange={e => setPaidVal(Number(e.target.value))}
                    className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 font-mono font-black text-emerald-700 focus:outline-none text-xs"
                  />
                  <p className="text-[9px] text-slate-400 mt-0.5">{language === 'ta' ? 'சப்ளையருக்கு இப்போது செலுத்திய பணம்' : 'Enter amount paid on delivery'}</p>
                </div>

                <div className="text-right space-y-1 border bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border-slate-100 dark:border-slate-800 font-mono">
                  <p className="text-xs font-black text-slate-950 dark:text-white">{t('total')}: ₹{grandTotal}</p>
                  <p className="text-xs text-rose-600 font-black">{t('thBalanceAmount')}: ₹{balanceAmount}</p>
                </div>
              </div>

              {/* Save or Cancel */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setShowAddModal(false)} 
                  className="px-4 py-2.5 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded-xl font-bold"
                >
                  {t('cancel')}
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black shadow-md shadow-emerald-700/10"
                >
                  ✓ {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
