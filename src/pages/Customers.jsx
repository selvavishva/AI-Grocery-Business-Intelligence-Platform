import React, { useState } from 'react';
import {
  Users,
  Plus,
  Search,
  MessageSquare,
  Gift,
  Phone,
  MapPin,
  FileSpreadsheet,
  Trash2,
  X
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { generateMultiSheetExcel } from '../utils/exportUtils';

export const Customers = () => {
  const { customers, sales, addCustomer, deleteCustomer, storeProfile, metrics, t, language } = useStore();
  const { user } = useAuth();

  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedLedgerCust, setSelectedLedgerCust] = useState(null);
  const [validationError, setValidationError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    openingBalance: '0',
    notes: '',
    birthday: ''
  });

  const handleSaveCustomer = (e) => {
    e.preventDefault();
    setValidationError('');

    const phoneNum = formData.phone.trim();
    if (!formData.name.trim() || !phoneNum) {
      setValidationError(language === 'ta' ? '⚠️ பெயர் மற்றும் மொபைல் எண் கட்டாயம்!' : 'Customer Name and Phone are required!');
      return;
    }

    // Duplicate Check: unique phone number
    const isDuplicate = customers.some(c => c.phone === phoneNum);
    if (isDuplicate) {
      setValidationError(
        language === 'ta' 
          ? '⚠️ இந்த மொபைல் எண் கொண்ட வாடிக்கையாளர் ஏற்கனவே உள்ளார்!' 
          : '⚠️ A customer with this phone number already exists!'
      );
      return;
    }

    addCustomer(formData, user);
    setShowAddModal(false);
    setFormData({ name: '', phone: '', address: '', openingBalance: '0', notes: '', birthday: '' });
  };

  const handleDelete = (id, name) => {
    const message = language === 'ta'
      ? `"${name}" வாடிக்கையாளர் கணக்கை நீக்க விரும்புகிறீர்களா? (கடன் கணக்கு மற்றும் விவரங்கள் அனைத்தும் நீக்கப்படும்)`
      : `Are you sure you want to delete customer "${name}"? This will remove all their Khata records.`;
    
    if (window.confirm(message)) {
      deleteCustomer(id, user);
    }
  };

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  const sendWhatsAppReminder = (customer) => {
    const msg = language === 'ta'
      ? `வணக்கம் ${customer.name}, செல்வ ஸ்டோர் (Selvam Store).\nஉங்கள் கடை கடன் பாக்கித் தொகை: ₹${(customer.pendingAmount || 0).toLocaleString()}.\nதயவுசெய்து பணத்தை செலுத்தவும். நன்றி!`
      : `Hello ${customer.name}, greetings from Selvam Store.\nYour pending Khata credit balance is ₹${(customer.pendingAmount || 0).toLocaleString()}.\nKindly settle payment at your convenience. Thank you!`;

    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/91${customer.phone}?text=${encoded}`, '_blank');
  };

  return (
    <div className="space-y-4 text-xs font-semibold">
      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wide">
            <Users className="w-5.5 h-5.5 text-brand-600" /> {t('navCustomers')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">
            {language === 'ta' ? 'வாடிக்கையாளர்களின் கடை கடன் கணக்கு பதிவேடு' : 'Customer credit ledger & receivable dues.'} | {t('customerPending')}: <strong className="text-red-600 font-mono text-sm">₹{metrics.totalCustomerPending.toLocaleString()}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => generateMultiSheetExcel(storeProfile, { customers, products: [], sales: [], purchases: [], vendors: [], expenses: [], metrics })}
            className="px-4 py-2.5 rounded-xl font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs flex items-center gap-1.5 hover:bg-emerald-100"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> {language === 'ta' ? 'அறிக்கை (.xlsx)' : 'Export Excel'}
          </button>

          <button
            onClick={() => { setShowAddModal(true); setValidationError(''); }}
            className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-brand-600/10"
          >
            <Plus className="w-4.5 h-4.5" /> {language === 'ta' ? '+ புதிய வாடிக்கையாளர் (கடன்)' : '+ Add Khata Customer'}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2 w-full sm:w-80 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder={language === 'ta' ? 'பெயர் அல்லது மொபைல் எண் மூலம் தேடுக...' : 'Search by name or phone...'}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-xs text-slate-800 dark:text-slate-100 focus:outline-none w-full font-bold"
          />
        </div>
      </div>

      {/* Customer Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCustomers.map(c => {
          const hasPending = c.pendingAmount > 0;
          return (
            <div key={c._id || c.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-sm text-slate-900 dark:text-white">{c.name}</h3>
                  <span className="text-[10px] font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200 flex items-center gap-0.5">
                    <Gift className="w-3.5 h-3.5" /> {c.loyaltyPoints || 0} Pts
                  </span>
                </div>

                <div className="text-xs text-slate-500 space-y-1 pt-1 font-bold">
                  <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-brand-600" /> {c.phone}</p>
                  <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-emerald-600" /> {c.address || 'Madurai'}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[9.5px] font-extrabold uppercase text-slate-400 block tracking-wide">{t('customerPending')}</span>
                  <p className={`text-base font-mono font-black ${hasPending ? 'text-rose-600' : 'text-emerald-700'}`}>
                    ₹{(c.pendingAmount || 0).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {hasPending && (
                    <button
                      onClick={() => sendWhatsAppReminder(c)}
                      title={t('whatsappNotice')}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-300 font-extrabold text-xs flex items-center gap-1 hover:bg-emerald-100"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> Reminder
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedLedgerCust(c)}
                    className="px-3 py-1.5 rounded-xl bg-brand-600 text-white font-extrabold text-xs hover:bg-brand-700 shadow-sm shadow-brand-600/10"
                  >
                    {language === 'ta' ? 'பரிவர்த்தனை' : 'Ledger'}
                  </button>
                  <button
                    onClick={() => handleDelete(c._id || c.id, c.name)}
                    title={language === 'ta' ? 'நீக்கு' : 'Delete'}
                    className="p-1.5 rounded-lg border text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD CUSTOMER MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2.5">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">{language === 'ta' ? 'புதிய வாடிக்கையாளர் கணக்கு சேர்க்க' : 'Add New Customer Account'}</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {validationError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 font-extrabold text-[10.5px] animate-pulse">
                {validationError}
              </div>
            )}

            <form onSubmit={handleSaveCustomer} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thCustomerName')} *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ராஜா குமார்"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thPhone')} *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 9842154321"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-mono font-bold"
                />
                <p className="text-[9px] text-slate-400 mt-0.5">{language === 'ta' ? 'வாடிக்கையாளரின் 10 இலக்க மொபைல் எண்' : 'Enter 10-digit mobile number'}</p>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thAddress')}</label>
                <input
                  type="text"
                  placeholder="e.g. மதுரை"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{language === 'ta' ? 'துவக்க கடன் தொகை (₹):' : 'Opening Credit Balance (₹):'}</label>
                <input
                  type="number"
                  value={formData.openingBalance}
                  onChange={e => setFormData({ ...formData, openingBalance: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-mono font-bold"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2.5 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded-xl font-bold">{t('cancel')}</button>
                <button type="submit" className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-black">{t('save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CUSTOMER LEDGER STATEMENT */}
      {selectedLedgerCust && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs font-semibold">
            <div className="flex justify-between items-center border-b pb-2.5 border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-black text-base text-slate-900 dark:text-white">{selectedLedgerCust.name} — {t('khataStatement')}</h3>
                <p className="text-slate-400 mt-0.5">{t('thPhone')}: {selectedLedgerCust.phone} | {t('thPendingAmount')}: <strong className="text-rose-600 font-mono text-xs">₹{selectedLedgerCust.pendingAmount}</strong></p>
              </div>
              <button onClick={() => setSelectedLedgerCust(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {/* Sales ledger list */}
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {sales.filter(s => s.customerId === selectedLedgerCust._id || s.customerId === selectedLedgerCust.id).length === 0 ? (
                <p className="text-slate-400 font-bold py-6 text-center">
                  {language === 'ta' ? 'வியாபார பில் எதுவும் இல்லை.' : 'No invoices found for this customer.'}
                </p>
              ) : (
                sales.filter(s => s.customerId === selectedLedgerCust._id || s.customerId === selectedLedgerCust.id).map(s => (
                  <div key={s._id || s.id} className="p-3 rounded-xl border bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <div>
                      <span className="font-black text-brand-600 font-mono">{s.billNumber}</span>
                      <span className="text-[10px] text-slate-400 font-bold block mt-0.5">{s.date} {s.time}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-black text-slate-900 dark:text-white block">₹{s.grandTotal}</span>
                      <span className={`text-[9.5px] font-black uppercase ${s.balanceAmount === 0 ? 'text-emerald-600' : 'text-rose-600 animate-pulse'}`}>
                        {s.balanceAmount === 0 ? t('statusPaid') : `${t('statusPending')} ₹${s.balanceAmount}`}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button onClick={() => setSelectedLedgerCust(null)} className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-bold">{t('close')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
