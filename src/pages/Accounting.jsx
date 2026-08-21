import React, { useState } from 'react';
import { BookOpen, DollarSign, Landmark, Calculator, FileSpreadsheet, Calendar, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useStore, filterByDateRange } from '../context/StoreContext';
import { generateMultiSheetExcel } from '../utils/exportUtils';

export const Accounting = () => {
  const storeData = useStore();
  const { cashBook, bankBook, sales, purchases, expenses, metrics, storeProfile, t, language } = storeData;

  const [dateRange, setDateRange] = useState('This Month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [showClosingModal, setShowClosingModal] = useState(false);

  const [denominations, setDenominations] = useState({
    d500: 0,
    d200: 0,
    d100: 0,
    d50: 0,
    d20: 0,
    d10: 0,
    coins: 0
  });

  // Apply Date Filtering to Transactions
  const filteredSales = filterByDateRange(sales, dateRange, customStart, customEnd);
  const filteredPurchases = filterByDateRange(purchases, dateRange, customStart, customEnd);
  const filteredExpenses = filterByDateRange(expenses, dateRange, customStart, customEnd);
  const filteredCashBook = filterByDateRange(cashBook, dateRange, customStart, customEnd);
  const filteredBankBook = filterByDateRange(bankBook, dateRange, customStart, customEnd);

  // Compute Metrics for Selected Date Range
  const rangeSalesTotal = filteredSales.reduce((acc, curr) => acc + (curr.grandTotal || 0), 0);
  const rangePurchaseTotal = filteredPurchases.reduce((acc, curr) => acc + (curr.grandTotal || 0), 0);
  const rangeExpensesTotal = filteredExpenses.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const rangeNetProfit = rangeSalesTotal - rangePurchaseTotal - rangeExpensesTotal;

  const rangeCashInHand = filteredCashBook.reduce((acc, curr) => curr.type === 'IN' ? acc + curr.amount : acc - curr.amount, 0);
  const rangeBankBalance = filteredBankBook.reduce((acc, curr) => curr.type === 'IN' ? acc + curr.amount : acc - curr.amount, 0);

  // Custom data object to pass to exporter
  const filteredStoreData = {
    ...storeData,
    sales: filteredSales,
    purchases: filteredPurchases,
    expenses: filteredExpenses,
    cashBook: filteredCashBook,
    bankBook: filteredBankBook,
    metrics: {
      ...metrics,
      todaySalesTotal: rangeSalesTotal,
      todayPurchaseTotal: rangePurchaseTotal,
      todayExpensesTotal: rangeExpensesTotal,
      netProfitTotal: rangeNetProfit,
      cashInHand: rangeCashInHand,
      bankBalance: rangeBankBalance
    }
  };

  const physicalTotal =
    (denominations.d500 * 500) +
    (denominations.d200 * 200) +
    (denominations.d100 * 100) +
    (denominations.d50 * 50) +
    (denominations.d20 * 20) +
    (denominations.d10 * 10) +
    Number(denominations.coins || 0);

  const variance = physicalTotal - rangeCashInHand;

  return (
    <div className="space-y-4 text-xs font-semibold">
      {/* Header Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2 uppercase tracking-wide">
            <BookOpen className="w-5.5 h-5.5 text-brand-600" /> {t('navAccounting')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">
            {language === 'ta' ? 'கடை ரொக்க பெட்டி மற்றும் ஆன்லைன் கணக்கு வரவு-செலவு பதிவேடு' : 'Shop physical cash book & online digital register ledger.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => generateMultiSheetExcel(storeProfile, filteredStoreData)}
            className="px-4 py-2.5 rounded-xl font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs flex items-center gap-1.5 hover:bg-emerald-100"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> {language === 'ta' ? 'எக்செல் டவுன்லோட்' : 'Export Excel'}
          </button>
          <button
            onClick={() => setShowClosingModal(true)}
            className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-brand-600/10"
          >
            <Calculator className="w-4.5 h-4.5" /> {language === 'ta' ? 'பெட்டி பணம் சரிபார்த்தல்' : 'Denomination Audit'}
          </button>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-brand-600" />
            <span className="font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-300">{language === 'ta' ? 'தேதி வரம்பு வடிகட்டி:' : 'Filter Daybook by Date Range:'}</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['Today', 'Yesterday', 'This Week', 'This Month', 'Last Month', 'Last 3 Months', 'Last 6 Months', 'Custom'].map(range => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1.5 rounded-lg font-black text-[10px] uppercase transition-all ${dateRange === range ? 'bg-brand-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200'}`}
              >
                {range === 'Today' ? (language === 'ta' ? 'இன்று' : 'Today') :
                 range === 'Yesterday' ? (language === 'ta' ? 'நேற்று' : 'Yesterday') :
                 range === 'This Week' ? (language === 'ta' ? 'இந்த வாரம்' : 'This Week') :
                 range === 'This Month' ? (language === 'ta' ? 'இந்த மாதம்' : 'This Month') :
                 range === 'Last Month' ? (language === 'ta' ? 'கடந்த மாதம்' : 'Last Month') :
                 range === 'Last 3 Months' ? (language === 'ta' ? 'கடந்த 3 மாதங்கள்' : 'Last 3 Months') :
                 range === 'Last 6 Months' ? (language === 'ta' ? 'கடந்த 6 மாதங்கள்' : 'Last 6 Months') :
                 (language === 'ta' ? 'தேதி தேர்வு' : 'Custom')}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Date Range Picker */}
        {dateRange === 'Custom' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-sm pt-1 animate-fadeIn">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-extrabold uppercase">{language === 'ta' ? 'துவக்க தேதி:' : 'Start Date:'}</label>
              <input
                type="date"
                value={customStart}
                onChange={e => setCustomStart(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2 font-mono text-xs font-bold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-extrabold uppercase">{language === 'ta' ? 'முடிவு தேதி:' : 'End Date:'}</label>
              <input
                type="date"
                value={customEnd}
                onChange={e => setCustomEnd(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2 font-mono text-xs font-bold"
              />
            </div>
          </div>
        )}
      </div>

      {/* Scoped Profit & Loss Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 border-l-4 border-l-brand-600 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider block">{language === 'ta' ? 'தேர்ந்தெடுக்கப்பட்ட கால அளவு விற்பனை' : 'Range Sales'}</span>
          <p className="text-2xl font-mono font-black text-brand-600 mt-1.5">
            ₹{rangeSalesTotal.toLocaleString()}
          </p>
          <span className="text-[9px] text-slate-400 font-bold block mt-1">{language === 'ta' ? 'மொத்த விற்பனை பில் வரவுகள்' : 'Combined credit and paid invoices'}</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 border-l-4 border-l-rose-500 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider block">{language === 'ta' ? 'கொள்முதல் + கடை செலவுகள்' : 'Purchases & Expenses'}</span>
          <p className="text-2xl font-mono font-black text-rose-600 mt-1.5">
            ₹{(rangePurchaseTotal + rangeExpensesTotal).toLocaleString()}
          </p>
          <span className="text-[9px] text-slate-400 font-bold block mt-1">₹{rangePurchaseTotal.toLocaleString()} {language === 'ta' ? 'சரக்கு வாங்கியது' : 'stock purchases'} + ₹{rangeExpensesTotal.toLocaleString()} {language === 'ta' ? 'கடை செலவுகள்' : 'expenses'}</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 border-l-4 border-l-emerald-600 shadow-sm">
          <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider block">{language === 'ta' ? 'தேர்ந்தெடுக்கப்பட்ட கால லாபம்' : 'Net Profit (Loss)'}</span>
          <p className="text-2xl font-mono font-black text-emerald-700 dark:text-emerald-400 mt-1.5">
            ₹{rangeNetProfit.toLocaleString()}
          </p>
          <span className="text-[9px] text-slate-400 font-bold block mt-1">{language === 'ta' ? 'மொத்த விற்பனை - (கொள்முதல் + செலவுகள்)' : 'Sales - Purchases - Expenses'}</span>
        </div>
      </div>

      {/* Cash & Bank Registers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Cash Book */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-3 shadow-sm">
          <div className="flex items-center justify-between border-b pb-2.5 border-slate-100 dark:border-slate-800">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <DollarSign className="w-4.5 h-4.5 text-emerald-600" /> {t('cashBookTitle')}
            </h3>
            <span className="font-mono font-black text-xs text-emerald-700">{language === 'ta' ? 'கால ரொக்க இருப்பு:' : 'Period Cash:'} ₹{rangeCashInHand.toLocaleString()}</span>
          </div>

          <div className="max-h-60 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-50 dark:divide-slate-850">
            {filteredCashBook.length === 0 ? (
              <p className="text-slate-400 font-bold text-center py-6">
                {language === 'ta' ? 'ரொக்க பதிவுகள் எதுவும் இல்லை.' : 'No cash book entries for this range.'}
              </p>
            ) : (
              filteredCashBook.map((cb, idx) => (
                <div key={cb.id || idx} className="pt-2.5 first:pt-0 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{cb.description}</span>
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{cb.date}</span>
                  </div>
                  <span className={`font-mono font-black ${cb.type === 'IN' ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {cb.type === 'IN' ? '+' : '-'} ₹{cb.amount}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Bank / UPI Book */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-3 shadow-sm">
          <div className="flex items-center justify-between border-b pb-2.5 border-slate-100 dark:border-slate-800">
            <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <Landmark className="w-4.5 h-4.5 text-brand-600" /> {t('bankBookTitle')}
            </h3>
            <span className="font-mono font-black text-xs text-brand-600">{language === 'ta' ? 'கால ஆன்லைன் வரவு:' : 'Period Bank:'} ₹{rangeBankBalance.toLocaleString()}</span>
          </div>

          <div className="max-h-60 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-50 dark:divide-slate-850">
            {filteredBankBook.length === 0 ? (
              <p className="text-slate-400 font-bold text-center py-6">
                {language === 'ta' ? 'ஆன்லைன் பதிவுகள் எதுவும் இல்லை.' : 'No UPI bank book entries for this range.'}
              </p>
            ) : (
              filteredBankBook.map((bb, idx) => (
                <div key={bb.id || idx} className="pt-2.5 first:pt-0 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{bb.description}</span>
                    <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{bb.date}</span>
                  </div>
                  <span className={`font-mono font-black ${bb.type === 'IN' ? 'text-brand-600' : 'text-rose-600'}`}>
                    {bb.type === 'IN' ? '+' : '-'} ₹{bb.amount}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* DENOMINATION CLOSING AUDIT MODAL */}
      {showClosingModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-xs font-semibold">
            <div className="flex justify-between items-center border-b pb-2.5 border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Calculator className="w-4.5 h-4.5 text-emerald-600" /> {t('denominationAudit')}
              </h3>
              <button onClick={() => setShowClosingModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { label: '₹500 Notes (ரூ 500 தாள்)', key: 'd500' },
                { label: '₹200 Notes (ரூ 200 தாள்)', key: 'd200' },
                { label: '₹100 Notes (ரூ 100 தாள்)', key: 'd100' },
                { label: '₹50 Notes (ரூ 50 தாள்)', key: 'd50' },
                { label: '₹20 Notes (ரூ 20 தாள்)', key: 'd20' },
                { label: '₹10 Notes (ரூ 10 தாள்)', key: 'd10' },
              ].map(denom => (
                <div key={denom.key} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                  <span className="font-bold text-[10px]">{denom.label}:</span>
                  <input
                    type="number"
                    value={denominations[denom.key] || ''}
                    onChange={e => setDenominations({ ...denominations, [denom.key]: Number(e.target.value) })}
                    className="w-14 bg-white dark:bg-slate-900 border rounded p-1 text-center font-mono font-bold text-xs focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 space-y-1.5 font-mono">
              <div className="flex justify-between"><span>{t('physicalCashCount')}:</span><span className="font-black text-emerald-700">₹{physicalTotal}</span></div>
              <div className="flex justify-between"><span>{language === 'ta' ? 'ரொக்கப் பதிவேடு (கணினி):' : 'System Cash Register:'}</span><span className="font-bold">₹{rangeCashInHand}</span></div>
              <div className="flex justify-between pt-1 border-t font-black text-xs">
                <span>{t('varianceCheck')}:</span>
                <span className={variance === 0 ? 'text-emerald-700' : 'text-rose-600'}>
                  {variance === 0 ? t('exactMatch') : `Variance: ₹${variance}`}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button onClick={() => setShowClosingModal(false)} className="px-4 py-2.5 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded-xl font-bold">{t('cancel')}</button>
              <button onClick={() => { alert('Audit saved!'); setShowClosingModal(false); }} className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-black shadow-md shadow-brand-600/10">{t('save')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
