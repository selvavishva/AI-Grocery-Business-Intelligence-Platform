import React, { useState } from 'react';
import { TrendingDown, Plus, Search, FileSpreadsheet, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { generateMultiSheetExcel } from '../utils/exportUtils';

export const Expenses = () => {
  const { expenses, addExpense, storeProfile, metrics, t, language } = useStore();
  const { user } = useAuth();

  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [validationError, setValidationError] = useState('');

  const [formData, setFormData] = useState({
    category: 'Electricity Bill (மின்சாரம்)',
    title: '',
    amount: '',
    paymentMode: 'Cash',
    remarks: ''
  });

  const handleSaveExpense = (e) => {
    e.preventDefault();
    setValidationError('');

    const amt = Number(formData.amount);
    const titleText = formData.title.trim();

    if (!titleText || !formData.amount) {
      setValidationError(language === 'ta' ? '⚠️ செலவு விபரம் மற்றும் தொகை கட்டாயம்!' : '⚠️ Title and Amount are required!');
      return;
    }

    // Duplicate Check: Same title and amount on the same day
    const todayStr = new Date().toISOString().split('T')[0];
    const isDuplicate = expenses.some(exp => 
      exp.date === todayStr && 
      exp.title.toLowerCase().trim() === titleText.toLowerCase() && 
      Number(exp.amount) === amt
    );

    if (isDuplicate) {
      setValidationError(
        language === 'ta' 
          ? '⚠️ இந்த செலவு விவரம் ஏற்கனவே இன்று இதே தொகையுடன் பதிவு செய்யப்பட்டுள்ளது!' 
          : '⚠️ This exact expense title and amount has already been recorded today!'
      );
      return;
    }

    addExpense({
      ...formData,
      title: titleText,
      amount: amt
    }, user);

    setShowAddModal(false);
    setFormData({ category: 'Electricity Bill (மின்சாரம்)', title: '', amount: '', paymentMode: 'Cash', remarks: '' });
  };

  React.useEffect(() => {
    window.resetOcrFormState = () => {
      setFormData({ category: 'Electricity Bill (மின்சாரம்)', title: '', amount: '', paymentMode: 'Cash', remarks: '' });
    };
    return () => {
      window.resetOcrFormState = null;
    };
  }, []);

  const filteredExpenses = expenses.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 text-xs font-semibold">
      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2 uppercase tracking-wide">
            <TrendingDown className="w-5.5 h-5.5 text-rose-600" /> {t('navExpenses')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">
            {t('todayExpenses')}: <strong className="text-rose-600 font-mono text-sm">₹{metrics.todayExpensesTotal.toLocaleString()}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => generateMultiSheetExcel(storeProfile, { expenses, products: [], sales: [], purchases: [], customers: [], vendors: [], metrics })}
            className="px-4 py-2.5 rounded-xl font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs flex items-center gap-1.5 hover:bg-emerald-100"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> {language === 'ta' ? 'அறிக்கை (.xlsx)' : 'Export Excel'}
          </button>

          <button
            onClick={() => { setShowAddModal(true); setValidationError(''); }}
            className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-rose-600/10"
          >
            <Plus className="w-4.5 h-4.5" /> {language === 'ta' ? '+ புதிய செலவு பதிவு' : '+ Log Expense'}
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2 w-full sm:w-80 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder={language === 'ta' ? 'செலவு விபரம் அல்லது வகை மூலம் தேடுக...' : 'Search by expense title or category...'}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-xs text-slate-800 dark:text-slate-100 focus:outline-none w-full font-bold"
          />
        </div>
      </div>

      {/* Expenses List Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase text-slate-500 tracking-wider">
                <th className="p-3.5 font-extrabold">{t('date')}</th>
                <th className="p-3.5 font-extrabold">{t('thCategory')}</th>
                <th className="p-3.5 font-extrabold">{t('thExpenseTitle')}</th>
                <th className="p-3.5 font-extrabold text-right">{t('amount')} (₹)</th>
                <th className="p-3.5 font-extrabold">{t('thPaymentMode')}</th>
                <th className="p-3.5 font-extrabold">{t('thRemarks')}</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-400 font-bold">
                    {language === 'ta' ? 'செலவு பதிவுகள் எதுவும் இல்லை.' : 'No expenses logged.'}
                  </td>
                </tr>
              ) : (
                filteredExpenses.map(exp => (
                  <tr key={exp._id || exp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-3.5 text-slate-600 dark:text-slate-400 font-mono">{exp.date}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-lg bg-rose-50 text-rose-700 font-black text-[10px] border border-rose-100 uppercase">
                        {exp.category}
                      </span>
                    </td>
                    <td className="p-3.5 font-black text-slate-900 dark:text-white">{exp.title}</td>
                    <td className="p-3.5 text-right font-mono font-black text-rose-600">₹{exp.amount}</td>
                    <td className="p-3.5 text-slate-600 dark:text-slate-400">{exp.paymentMode === 'Cash' ? t('todayCash') : t('todayUPI')}</td>
                    <td className="p-3.5 text-slate-400 italic font-bold">{exp.remarks || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD EXPENSE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2.5 border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">{language === 'ta' ? 'புதிய கடை செலவு பதிவு' : 'Log New Expense'}</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {validationError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 font-extrabold text-[10.5px] animate-pulse">
                {validationError}
              </div>
            )}

            <form onSubmit={handleSaveExpense} className="space-y-3.5">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thExpenseTitle')} *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. டீ மற்றும் வடை செலவு, கடை மின்சார பில்..."
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thCategory')}</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-bold"
                >
                  <option value="Electricity Bill (மின்சாரம்)">{t('catElectricity')}</option>
                  <option value="Transport & Freight (போக்குவரத்து)">{t('catTransport')}</option>
                  <option value="Staff Salary (சம்பளம்)">{t('catSalary')}</option>
                  <option value="Shop Rent (கடை வாடகை)">{t('catRent')}</option>
                  <option value="Tea & Refreshments (தேநீர்/சிற்றுண்டி)">{t('catTea')}</option>
                  <option value="Maintenance & Repairs (பராமரிப்பு)">{t('catMaintenance')}</option>
                  <option value="Miscellaneous (இதர செலவுகள்)">{t('catMisc')}</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('amount')} (₹) *</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 150"
                  value={formData.amount}
                  onChange={e => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thPaymentMode')}</label>
                <select
                  value={formData.paymentMode}
                  onChange={e => setFormData({ ...formData, paymentMode: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-bold"
                >
                  <option value="Cash">{t('todayCash')}</option>
                  <option value="UPI">{t('todayUPI')}</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thRemarks')}</label>
                <input
                  type="text"
                  placeholder="e.g. குறிப்புகள்..."
                  value={formData.remarks}
                  onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 text-xs font-bold"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2.5 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded-xl font-bold">{t('cancel')}</button>
                <button type="submit" className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black">{t('save')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
