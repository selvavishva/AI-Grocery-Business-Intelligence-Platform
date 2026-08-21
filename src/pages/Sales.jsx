import React, { useState } from 'react';
import { Receipt, Search, FileSpreadsheet, FileText } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { generateMultiSheetExcel, generatePdfReport } from '../utils/exportUtils';

export const Sales = () => {
  const { sales, storeProfile, metrics, t, language } = useStore();

  const [search, setSearch] = useState('');
  const [selectedSale, setSelectedSale] = useState(null);

  const filteredSales = sales.filter(s =>
    s.billNumber.toLowerCase().includes(search.toLowerCase()) ||
    s.customerName?.toLowerCase().includes(search.toLowerCase()) ||
    s.paymentMode?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 text-xs">
      <div className="erp-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-brand-600" /> {t('navSales')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('todaySales')}: <strong className="text-emerald-600 font-mono">₹{metrics.todaySalesTotal.toLocaleString()}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => generateMultiSheetExcel(storeProfile, { sales, products: [], purchases: [], customers: [], vendors: [], expenses: [], metrics })}
            className="px-3 py-1.5 rounded font-bold bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs flex items-center gap-1"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
          </button>
        </div>
      </div>

      <div className="erp-card p-3 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-2 w-full sm:w-72 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700">
          <Search className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder={t('search')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-xs text-slate-800 dark:text-slate-100 focus:outline-none w-full"
          />
        </div>
      </div>

      <div className="erp-table-container">
        <div className="overflow-x-auto">
          <table className="erp-table">
            <thead>
              <tr>
                <th>{t('thBillNo')}</th>
                <th>{t('date')}</th>
                <th>{t('thCustomerName')}</th>
                <th>{t('thPaymentMode')}</th>
                <th className="text-right">{t('thGrandTotal')}</th>
                <th className="text-right">{t('thPaidAmount')}</th>
                <th className="text-right">{t('thBalanceAmount')}</th>
                <th className="text-center">{t('filter')}</th>
                <th className="text-center">{t('actions')}</th>
              </tr>
            </thead>

            <tbody>
              {filteredSales.map(s => (
                <tr key={s.id}>
                  <td className="font-bold text-brand-600">{s.billNumber}</td>
                  <td className="text-slate-600 dark:text-slate-400">{s.date} {s.time}</td>
                  <td className="font-bold text-slate-900 dark:text-white">{s.customerName}</td>
                  <td className="font-bold text-slate-700 dark:text-slate-300">{s.paymentMode === 'Cash' ? t('todayCash') : t('todayUPI')}</td>
                  <td className="text-right font-mono font-extrabold text-slate-900 dark:text-white">₹{s.grandTotal}</td>
                  <td className="text-right font-mono text-emerald-700 font-bold">₹{s.paidAmount}</td>
                  <td className="text-right font-mono text-red-600 font-bold">₹{s.balanceAmount}</td>
                  <td className="text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${s.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {s.status === 'Paid' ? t('statusPaid') : t('statusPending')}
                    </span>
                  </td>
                  <td className="text-center">
                    <button onClick={() => setSelectedSale(s)} className="px-2 py-0.5 rounded bg-brand-600 text-white font-bold text-[10px]">
                      {language === 'ta' ? 'விபரம்' : 'Details'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedSale && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 p-5 rounded-lg border shadow-xl space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">{t('thBillNo')}: {selectedSale.billNumber}</h3>
              <button onClick={() => setSelectedSale(null)} className="text-slate-400">✕</button>
            </div>

            <div className="space-y-1">
              <p>{t('thCustomerName')}: <span className="font-bold text-slate-900 dark:text-white">{selectedSale.customerName}</span></p>
              <p>{t('date')}: {selectedSale.date} {selectedSale.time}</p>
            </div>

            <div className="border rounded p-2 max-h-36 overflow-y-auto space-y-1">
              {selectedSale.items?.map((item, i) => (
                <div key={i} className="flex justify-between text-[11px]">
                  <span>{item.productName} ({item.qty} × ₹{item.price})</span>
                  <span className="font-mono font-bold">₹{item.total}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-2 space-y-1 font-mono">
              <div className="flex justify-between font-extrabold text-sm"><span>{t('thGrandTotal')}:</span><span className="text-emerald-700">₹{selectedSale.grandTotal}</span></div>
            </div>

            <div className="flex justify-end pt-2">
              <button onClick={() => setSelectedSale(null)} className="px-4 py-1.5 rounded bg-slate-200 dark:bg-slate-800 font-bold">{t('close')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
