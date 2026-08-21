import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  Plus, 
  Search, 
  Phone, 
  MapPin, 
  FileSpreadsheet,
  Trash2,
  X,
  Check
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { generateMultiSheetExcel } from '../utils/exportUtils';

export const Vendors = () => {
  const { vendors, purchases, addVendor, deleteVendor, storeProfile, metrics, t, language, fmcgCompanies, recordCompanySelection } = useStore();
  const { user } = useAuth();

  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [selectedLedgerVendor, setSelectedLedgerVendor] = useState(null);

  // FMCG Combobox states
  const [companyQuery, setCompanyQuery] = useState('');
  const [showCompanyDropdown, setShowCompanyDropdown] = useState(false);
  const [customCompanyInput, setCustomCompanyInput] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    gstin: '',
    openingBalance: '0',
    notes: '',
    company: ''
  });

  // Filter & prioritize companies based on count and query
  const filteredCompanies = useMemo(() => {
    const sorted = [...fmcgCompanies].sort((a, b) => (b.count || 0) - (a.count || 0));
    
    if (!companyQuery.trim()) return sorted;

    const q = companyQuery.toLowerCase().trim();
    return sorted.filter(c => 
      c.en.toLowerCase().includes(q) || 
      (c.ta && c.ta.toLowerCase().includes(q))
    );
  }, [fmcgCompanies, companyQuery]);

  const handleSaveVendor = (e) => {
    e.preventDefault();
    setValidationError('');

    const vendorName = formData.name.trim();
    if (!vendorName) {
      setValidationError(language === 'ta' ? '⚠️ சப்ளையர் பெயர் கட்டாயம்!' : '⚠️ Vendor Name is required!');
      return;
    }

    // Duplicate Check: unique name or unique GSTIN
    const isDuplicate = vendors.some(v => 
      v.name.toLowerCase() === vendorName.toLowerCase() || 
      (formData.gstin.trim() && v.gstin?.toLowerCase() === formData.gstin.trim().toLowerCase())
    );

    if (isDuplicate) {
      setValidationError(
        language === 'ta' 
          ? '⚠️ இந்த சப்ளையர் பெயர் அல்லது GSTIN ஏற்கனவே உள்ளது!' 
          : '⚠️ A vendor with this name or GSTIN already exists!'
      );
      return;
    }

    let finalCompany = formData.company;
    if (finalCompany && finalCompany.toLowerCase() === 'others') {
      if (!customCompanyInput.trim()) {
        setValidationError(language === 'ta' ? '⚠️ நிறுவனத்தின் பெயரை உள்ளிடவும்!' : '⚠️ Custom Company Name is required!');
        return;
      }
      finalCompany = customCompanyInput.trim();
    }

    // Save and record selection of company brand
    if (finalCompany) {
      recordCompanySelection(finalCompany);
    }

    addVendor({ ...formData, company: finalCompany }, user);
    setShowAddModal(false);
    setFormData({ name: '', phone: '', address: '', gstin: '', openingBalance: '0', notes: '', company: '' });
    setCompanyQuery('');
    setCustomCompanyInput('');
  };

  const handleDelete = (id, name) => {
    const message = language === 'ta'
      ? `"${name}" சப்ளையர் கணக்கை நீக்க விரும்புகிறீர்களா? (அவரது கொள்முதல் பதிவுகள் மற்றும் பாக்கிகள் அனைத்தும் நீக்கப்படும்)`
      : `Are you sure you want to delete supplier "${name}"? This will delete all their purchase ledger histories.`;

    if (window.confirm(message)) {
      deleteVendor(id, user);
    }
  };

  const filteredVendors = vendors.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    (v.company && v.company.toLowerCase().includes(search.toLowerCase())) ||
    (v.gstin && v.gstin.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-4 text-xs font-semibold">
      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2 uppercase tracking-wide">
            <Building2 className="w-5.5 h-5.5 text-brand-600" /> {t('navVendors')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">
            {language === 'ta' ? 'சரக்கு விநியோகஸ்தர்களின் கணக்கு பதிவேடு' : 'Wholesale suppliers and outstandings.'} | {t('vendorOutstanding')}: <strong className="text-amber-600 font-mono text-sm">₹{metrics.totalVendorOutstanding.toLocaleString()}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => generateMultiSheetExcel(storeProfile, { vendors, products: [], sales: [], purchases: [], customers: [], expenses: [], metrics })}
            className="px-4 py-2.5 rounded-xl font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs flex items-center gap-1.5 hover:bg-emerald-100"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> {language === 'ta' ? 'அறிக்கை (.xlsx)' : 'Export Excel'}
          </button>

          <button
            onClick={() => { setShowAddModal(true); setValidationError(''); }}
            className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-brand-600/10"
          >
            <Plus className="w-4.5 h-4.5" /> {language === 'ta' ? '+ புதிய சப்ளையர்' : '+ Add Supplier'}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2 w-full sm:w-80 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder={language === 'ta' ? 'பெயர், நிறுவனம் அல்லது GSTIN கொண்டு தேடுக...' : 'Search by name, FMCG company, GSTIN...'}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-xs text-slate-800 dark:text-slate-100 focus:outline-none w-full font-bold"
          />
        </div>
      </div>

      {/* Vendors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredVendors.map(v => (
          <div key={v._id || v.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="space-y-2">
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-black text-sm text-slate-900 dark:text-white leading-tight">{v.name}</h3>
                {v.company && (
                  <span className="px-2 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900 text-[9px] font-black uppercase shrink-0">
                    {v.company}
                  </span>
                )}
              </div>
              <p className="text-[10px] font-mono text-brand-600 font-bold">{t('thGSTIN')}: {v.gstin || 'N/A'}</p>

              <div className="text-xs text-slate-500 space-y-1 pt-1 font-bold">
                <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-brand-600" /> {v.phone || 'N/A'}</p>
                <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-emerald-600" /> {v.address || 'N/A'}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[9.5px] font-extrabold uppercase text-slate-400 block tracking-wide">{t('vendorOutstanding')}</span>
                <p className="text-base font-mono font-black text-amber-600">
                  ₹{(v.outstandingBalance || 0).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSelectedLedgerVendor(v)}
                  className="px-3 py-1.5 rounded-xl bg-brand-600 text-white font-extrabold text-xs hover:bg-brand-700 shadow-sm shadow-brand-600/10"
                >
                  {language === 'ta' ? 'பதிவேடு' : 'Ledger'}
                </button>
                <button
                  onClick={() => handleDelete(v._id || v.id, v.name)}
                  title={language === 'ta' ? 'நீக்கு' : 'Delete'}
                  className="p-1.5 rounded-lg border text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ADD VENDOR MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2.5">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">{language === 'ta' ? 'புதிய சப்ளையர் கணக்கு சேர்க்க' : 'Add New Supplier Vendor'}</h3>
              <button 
                onClick={() => {
                  setShowAddModal(false);
                  setCompanyQuery('');
                  setCustomCompanyInput('');
                  setShowCompanyDropdown(false);
                }} 
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            {validationError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 font-extrabold text-[10.5px] animate-pulse">
                {validationError}
              </div>
            )}

            <form onSubmit={handleSaveVendor} className="space-y-3.5">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thVendorName')} *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. மதுரை அரிசி ஆலை, கோல்டு வின்னர் ஏஜென்சி"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-bold"
                />
              </div>

              {/* FMCG Company Autocomplete Combobox */}
              <div className="relative">
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  🏢 {language === 'ta' ? 'வழங்கும் நிறுவனம் (FMCG Company)' : 'FMCG Company Brand'}
                </label>
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 border rounded-xl p-1 px-2.5">
                  <input
                    type="text"
                    placeholder={language === 'ta' ? 'தேடுக: ஆச்சி, HUL, MTR...' : 'Search or type: ITC, Britannia, Amul...'}
                    value={companyQuery}
                    onChange={e => {
                      setCompanyQuery(e.target.value);
                      setFormData({ ...formData, company: e.target.value });
                      setShowCompanyDropdown(true);
                    }}
                    onFocus={() => setShowCompanyDropdown(true)}
                    className="w-full bg-transparent focus:outline-none text-xs font-bold py-1.5"
                  />
                  {companyQuery && (
                    <button
                      type="button"
                      onClick={() => { setCompanyQuery(''); setFormData({ ...formData, company: '' }); }}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Autocomplete Dropdown List */}
                {showCompanyDropdown && (
                  <div className="absolute top-16 left-0 right-0 max-h-48 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 p-1.5 flex flex-col">
                    {filteredCompanies.length === 0 ? (
                      <>
                        <div className="p-2 text-slate-550 dark:text-slate-450 italic font-semibold text-[11px]">
                          {language === 'ta' ? 'பொருந்தும் நிறுவனம் எதுவும் இல்லை' : 'No matching company found'}
                        </div>
                        {companyQuery.trim() && (
                          <>
                            <hr className="border-slate-100 dark:border-slate-800 my-1" />
                            <div 
                              onClick={() => {
                                const newCompany = companyQuery.trim();
                                setFormData({ ...formData, company: newCompany });
                                setCompanyQuery(newCompany);
                                recordCompanySelection(newCompany);
                                setShowCompanyDropdown(false);
                              }}
                              className="p-2 text-left hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer font-bold text-brand-600 text-[11px]"
                            >
                              + Add "{companyQuery.trim()}"
                            </div>
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        {filteredCompanies.map(c => {
                          const displayName = language === 'ta' ? (c.ta || c.en) : c.en;
                          const subName = language === 'ta' ? c.en : (c.ta || '');
                          const isSelected = formData.company.toLowerCase() === c.en.toLowerCase();
                          return (
                            <div
                              key={c.en}
                              onClick={() => {
                                setFormData({ ...formData, company: c.en });
                                setCompanyQuery(c.en);
                                setShowCompanyDropdown(false);
                              }}
                              className="p-2 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer rounded-lg text-[11px]"
                            >
                              <div className="flex items-center gap-1.5">
                                <span className={isSelected ? "text-brand-600 font-bold" : "text-slate-400"}>✓</span>
                                <div>
                                  <span className={`font-black ${isSelected ? 'text-brand-600' : 'text-slate-800 dark:text-slate-100'}`}>{displayName}</span>
                                  {subName && subName !== displayName && (
                                    <span className="text-[9px] text-slate-400 font-bold block">{subName}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        
                        <hr className="border-slate-100 dark:border-slate-800 my-1" />
                        <div 
                          onClick={() => {
                            const newCompany = companyQuery.trim() || (language === 'ta' ? 'புதிய நிறுவனம்' : 'New Company');
                            setFormData({ ...formData, company: newCompany });
                            setCompanyQuery(newCompany);
                            recordCompanySelection(newCompany);
                            setShowCompanyDropdown(false);
                          }}
                          className="p-2 text-left hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer font-bold text-brand-600 text-[11px]"
                        >
                          {companyQuery.trim() ? `+ Add "${companyQuery.trim()}"` : '+ Add New Company'}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {formData.company && formData.company.toLowerCase() === 'others' && (
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    {language === 'ta' ? 'நிறுவனத்தின் பெயர்' : 'Enter Company Name'} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={language === 'ta' ? 'விநியோகஸ்தர் நிறுவன பெயர்...' : 'Enter custom company name...'}
                    value={customCompanyInput}
                    onChange={e => setCustomCompanyInput(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-bold"
                  />
                </div>
              )}

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thGSTIN')}</label>
                <input
                  type="text"
                  placeholder="e.g. 33AAAFS1234F1Z5"
                  value={formData.gstin}
                  onChange={e => setFormData({ ...formData, gstin: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thPhone')}</label>
                <input
                  type="text"
                  placeholder="e.g. 9842100002"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{language === 'ta' ? 'துவக்க பாக்கித் தொகை (₹):' : 'Opening Outstanding Balance (₹):'}</label>
                <input
                  type="number"
                  value={formData.openingBalance}
                  onChange={e => setFormData({ ...formData, openingBalance: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-mono font-bold"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowAddModal(false);
                    setCompanyQuery('');
                    setCustomCompanyInput('');
                    setShowCompanyDropdown(false);
                  }} 
                  className="px-4 py-2.5 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded-xl font-bold"
                >
                  {t('cancel')}
                </button>
                <button type="submit" className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-black">{t('save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VENDOR LEDGER MODAL */}
      {selectedLedgerVendor && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs font-semibold">
            <div className="flex justify-between items-center border-b pb-2.5 border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-black text-base text-slate-900 dark:text-white">{selectedLedgerVendor.name} — {language === 'ta' ? 'கொள்முதல் பதிவேடு' : 'Purchase Ledger History'}</h3>
                <p className="text-slate-400 mt-0.5">{t('thPhone')}: {selectedLedgerVendor.phone || 'N/A'} | {t('thPendingAmount')}: <strong className="text-amber-600 font-mono text-xs">₹{selectedLedgerVendor.outstandingBalance}</strong></p>
              </div>
              <button onClick={() => setSelectedLedgerVendor(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {/* Purchases ledger list */}
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {purchases.filter(p => p.vendorId === selectedLedgerVendor._id || p.vendorId === selectedLedgerVendor.id).length === 0 ? (
                <p className="text-slate-400 font-bold py-6 text-center">
                  {language === 'ta' ? 'சரக்கு கொள்முதல் பில் எதுவும் இல்லை.' : 'No purchases found for this vendor supplier.'}
                </p>
              ) : (
                purchases.filter(p => p.vendorId === selectedLedgerVendor._id || p.vendorId === selectedLedgerVendor.id).map(p => (
                  <div key={p._id || p.id} className="p-3 rounded-xl border bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <div>
                      <span className="font-black text-brand-600 font-mono">{p.invoiceNumber}</span>
                      <span className="text-[10px] text-slate-400 font-bold block mt-0.5">{p.date}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-black text-slate-900 dark:text-white block">₹{p.grandTotal}</span>
                      <span className={`text-[9.5px] font-black uppercase ${p.status === 'Paid' ? 'text-emerald-600' : 'text-amber-600 animate-pulse'}`}>
                        {p.status === 'Paid' ? t('statusPaid') : `${t('statusPending')} ₹${p.balanceAmount}`}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button onClick={() => setSelectedLedgerVendor(null)} className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-bold">{t('close')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
