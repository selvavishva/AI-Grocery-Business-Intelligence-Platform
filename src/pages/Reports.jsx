import React, { useState } from 'react';
import { FileSpreadsheet, FileText, Download, Calendar } from 'lucide-react';
import { useStore, filterByDateRange } from '../context/StoreContext';
import { generateMultiSheetExcel, generatePdfReport } from '../utils/exportUtils';

export const Reports = () => {
  const storeData = useStore();
  const { storeProfile, metrics, t, language, sales, purchases, expenses, products, customers, vendors } = storeData;

  const [dateRange, setDateRange] = useState('This Month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  // Apply Date Filtering
  const filteredSales = filterByDateRange(sales, dateRange, customStart, customEnd);
  const filteredPurchases = filterByDateRange(purchases, dateRange, customStart, customEnd);
  const filteredExpenses = filterByDateRange(expenses, dateRange, customStart, customEnd);

  // Compute Metrics for Selected Range
  const rangeSalesTotal = filteredSales.reduce((acc, curr) => acc + (curr.grandTotal || 0), 0);
  const rangePurchaseTotal = filteredPurchases.reduce((acc, curr) => acc + (curr.grandTotal || 0), 0);
  const rangeExpensesTotal = filteredExpenses.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  const rangeNetProfit = rangeSalesTotal - rangePurchaseTotal - rangeExpensesTotal;

  // Custom data object to pass to exporter containing filtered arrays
  const filteredStoreData = {
    ...storeData,
    sales: filteredSales,
    purchases: filteredPurchases,
    expenses: filteredExpenses,
    metrics: {
      ...metrics,
      todaySalesTotal: rangeSalesTotal,
      todayPurchaseTotal: rangePurchaseTotal,
      todayExpensesTotal: rangeExpensesTotal,
      netProfitTotal: rangeNetProfit
    }
  };

  const reportList = [
    { 
      title: language === 'ta' ? 'விற்பனை பதிவேடு அறிக்கை' : 'Sales Register Report', 
      desc: language === 'ta' ? 'விற்பனை விவரங்களின் சுருக்கம்' : 'Summary of counter sales and bills',
      action: () => generatePdfReport(
        language === 'ta' ? `விற்பனை அறிக்கை (${dateRange})` : `Sales Report (${dateRange})`,
        [
          { header: language === 'ta' ? 'பில் எண்' : 'Bill No', key: 'billNumber' },
          { header: language === 'ta' ? 'தேதி' : 'Date', key: 'date' },
          { header: language === 'ta' ? 'வாடிக்கையாளர்' : 'Customer', key: 'customerName' },
          { header: language === 'ta' ? 'வகை' : 'Mode', key: 'paymentMode' },
          { header: language === 'ta' ? 'மொத்தம் (₹)' : 'Total (₹)', key: 'grandTotal' }
        ],
        filteredSales.map(s => ({ ...s, grandTotal: `₹${s.grandTotal}` })),
        storeProfile
      )
    },
    { 
      title: language === 'ta' ? 'சரக்கு இருப்பு அறிக்கை' : 'Stock Inventory Report', 
      desc: language === 'ta' ? 'தற்போதைய சரக்கு எண்ணிக்கை' : 'Current stock counts & low stock alerts',
      action: () => generatePdfReport(
        language === 'ta' ? 'சரக்கு இருப்பு அறிக்கை' : 'Stock Inventory Report',
        [
          { header: language === 'ta' ? 'பொருள் பெயர்' : 'Item Name', key: 'name' },
          { header: 'SKU', key: 'sku' },
          { header: language === 'ta' ? 'விற்பனை விலை' : 'Sale Price', key: 'sellingPrice' },
          { header: language === 'ta' ? 'சரக்கு இருப்பு' : 'Current Stock', key: 'currentStock' },
          { header: language === 'ta' ? 'அளவு' : 'Unit', key: 'unit' }
        ],
        products.map(p => ({ ...p, sellingPrice: `₹${p.sellingPrice}`, currentStock: `${p.currentStock} ${p.unit}` })),
        storeProfile
      )
    },
    { 
      title: language === 'ta' ? 'கடன் கணக்கு அறிக்கை (Khata)' : 'Customer Khata Dues Report', 
      desc: language === 'ta' ? 'வாடிக்கையாளர் நிலுவை தொகைகள்' : 'Pending customer credit balances',
      action: () => generatePdfReport(
        language === 'ta' ? 'கடன் வாடிக்கையாளர் அறிக்கை' : 'Customer Khata Report',
        [
          { header: language === 'ta' ? 'வாடிக்கையாளர்' : 'Customer Name', key: 'name' },
          { header: language === 'ta' ? 'மொபைல் எண்' : 'Phone', key: 'phone' },
          { header: language === 'ta' ? 'கடன் பாக்கி (₹)' : 'Khata Dues (₹)', key: 'pendingAmount' }
        ],
        customers.map(c => ({ ...c, pendingAmount: `₹${c.pendingAmount}` })),
        storeProfile
      )
    },
    { 
      title: language === 'ta' ? 'சப்ளையர் பாக்கி அறிக்கை' : 'Supplier Due Report', 
      desc: language === 'ta' ? 'விநியோகஸ்தர்களுக்கு கொடுக்க வேண்டியவை' : 'Wholesaler pending supplier balances',
      action: () => generatePdfReport(
        language === 'ta' ? 'சப்ளையர் பாக்கி அறிக்கை' : 'Supplier Dues Report',
        [
          { header: language === 'ta' ? 'சப்ளையர் பெயர்' : 'Supplier Name', key: 'name' },
          { header: language === 'ta' ? 'மொபைல் எண்' : 'Phone', key: 'phone' },
          { header: language === 'ta' ? 'கொடுக்க வேண்டிய பாக்கி (₹)' : 'Pending Outstandings (₹)', key: 'outstandingBalance' }
        ],
        vendors.map(v => ({ ...v, outstandingBalance: `₹${v.outstandingBalance}` })),
        storeProfile
      )
    },
    { 
      title: language === 'ta' ? 'கடை செலவுகள் அறிக்கை' : 'Store Expense Report', 
      desc: language === 'ta' ? 'கைப்பற்று வகைப்படுத்தப்பட்ட செலவுகள்' : 'Categorized business utility expenses',
      action: () => generatePdfReport(
        language === 'ta' ? `செலவு அறிக்கை (${dateRange})` : `Expense Report (${dateRange})`,
        [
          { header: language === 'ta' ? 'தேதி' : 'Date', key: 'date' },
          { header: language === 'ta' ? 'வகை' : 'Category', key: 'category' },
          { header: language === 'ta' ? 'செலவு விபரம்' : 'Title', key: 'title' },
          { header: language === 'ta' ? 'தொகை (₹)' : 'Amount (₹)', key: 'amount' }
        ],
        filteredExpenses.map(e => ({ ...e, amount: `₹${e.amount}` })),
        storeProfile
      )
    },
    { 
      title: language === 'ta' ? 'லாப நஷ்ட அறிக்கை (P&L)' : 'Profit & Loss Statement', 
      desc: language === 'ta' ? 'வணிக லாப நஷ்ட விவரம்' : 'Income vs purchase vs expenses summary',
      action: () => generatePdfReport(
        language === 'ta' ? `லாப நஷ்ட அறிக்கை (${dateRange})` : `Profit & Loss Statement (${dateRange})`,
        [
          { header: language === 'ta' ? 'விபரம்' : 'Particulars', key: 'metric' },
          { header: language === 'ta' ? 'தொகை (₹)' : 'Value (₹)', key: 'value' }
        ],
        [
          { metric: language === 'ta' ? 'மொத்த விற்பனை (Sales)' : 'Gross Sales Turnover', value: `₹${rangeSalesTotal}` },
          { metric: language === 'ta' ? 'மொத்த கொள்முதல் (Purchases)' : 'Total Purchases (Stock In)', value: `- ₹${rangePurchaseTotal}` },
          { metric: language === 'ta' ? 'கடை செலவுகள் (Expenses)' : 'Utility Store Expenses', value: `- ₹${rangeExpensesTotal}` },
          { metric: language === 'ta' ? 'நிகர லாபம் (Net Profit)' : 'Net Profit (Loss)', value: `₹${rangeNetProfit}` }
        ],
        storeProfile
      )
    }
  ];

  return (
    <div className="space-y-4 text-xs font-semibold">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2 uppercase tracking-wide">
            <FileSpreadsheet className="w-5.5 h-5.5 text-brand-600" /> {t('navReports')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">
            {language === 'ta' ? 'வணிக அறிக்கைகளை எக்செல் அல்லது PDF ஆக பதிவிறக்கவும்' : 'Download store business summary reports in Excel or PDF.'}
          </p>
        </div>

        <button
          onClick={() => generateMultiSheetExcel(storeProfile, filteredStoreData)}
          className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold flex items-center gap-1.5 shadow-md shadow-emerald-600/10"
        >
          <Download className="w-4.5 h-4.5" /> {language === 'ta' ? 'முழு அறிக்கை எக்செல் டவுன்லோட்' : 'Download Full Excel (.xlsx)'}
        </button>
      </div>

      {/* Date Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-brand-600" />
            <span className="font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-300">{language === 'ta' ? 'தேதி வரம்பு வடிகட்டி:' : 'Filter Reports by Date Range:'}</span>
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

        {/* Custom date range inputs */}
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

        {/* Selected date range metrics summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2 text-center text-xs">
          <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl">
            <span className="text-[10px] text-slate-400 uppercase font-extrabold">{t('todaySales')}</span>
            <p className="text-base font-black font-mono mt-1 text-slate-900 dark:text-white">₹{rangeSalesTotal.toLocaleString()}</p>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl">
            <span className="text-[10px] text-slate-400 uppercase font-extrabold">{t('todayPurchase')}</span>
            <p className="text-base font-black font-mono mt-1 text-slate-900 dark:text-white">₹{rangePurchaseTotal.toLocaleString()}</p>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl">
            <span className="text-[10px] text-slate-400 uppercase font-extrabold">{t('todayExpenses')}</span>
            <p className="text-base font-black font-mono mt-1 text-rose-600">₹{rangeExpensesTotal.toLocaleString()}</p>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 rounded-xl">
            <span className="text-[10px] text-emerald-800 dark:text-emerald-300 uppercase font-extrabold">{t('netProfit')}</span>
            <p className="text-base font-black font-mono mt-1 text-emerald-700 dark:text-emerald-400">₹{rangeNetProfit.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Reports Grid List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {reportList.map((report, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-shadow">
            <div>
              <h3 className="font-black text-sm text-slate-900 dark:text-white">{report.title}</h3>
              <p className="text-xs text-slate-500 mt-1 font-bold leading-normal">{report.desc}</p>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-bold">
              <button
                onClick={() => generateMultiSheetExcel(storeProfile, filteredStoreData)}
                className="flex-1 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-300 flex items-center justify-center gap-1.5 hover:bg-emerald-100"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Excel
              </button>
              <button
                onClick={report.action}
                className="flex-1 py-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-300 flex items-center justify-center gap-1.5 hover:bg-blue-100"
              >
                <FileText className="w-4 h-4 text-blue-600" /> PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
