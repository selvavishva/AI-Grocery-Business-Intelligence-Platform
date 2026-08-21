import React, { useState } from 'react';
import { CreditCard, Search, FileSpreadsheet, DollarSign, QrCode, Wallet, Landmark } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { generateMultiSheetExcel } from '../utils/exportUtils';

export const Payments = () => {
  const { sales, purchases, cashBook, bankBook, metrics, storeProfile, t } = useStore();

  const [search, setSearch] = useState('');

  // Collect All Payment Records
  const allPayments = [
    ...sales.map(s => ({
      id: `pay_s_${s.id}`,
      date: s.date,
      entity: s.customerName || 'Walk-in Customer',
      type: 'Customer Collection',
      amount: s.paidAmount,
      mode: s.paymentMode,
      ref: s.paymentDetails?.ref || s.billNumber,
      status: s.status
    })),
    ...purchases.map(p => ({
      id: `pay_p_${p.id}`,
      date: p.date,
      entity: p.vendorName,
      type: 'Vendor Disbursement',
      amount: p.paidAmount,
      mode: 'Bank / Transfer',
      ref: p.invoiceNumber,
      status: p.status
    }))
  ];

  const filteredPayments = allPayments.filter(p =>
    p.entity.toLowerCase().includes(search.toLowerCase()) ||
    p.ref.toLowerCase().includes(search.toLowerCase()) ||
    p.mode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-brand-500" /> Payment Transactions Register
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Complete transaction history for Cash, UPI, Cards, Net Banking, and Split payments.
          </p>
        </div>

        <button
          onClick={() => generateMultiSheetExcel(storeProfile, { sales, purchases, cashBook, bankBook, metrics, products: [], customers: [], vendors: [], expenses: [] })}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 text-xs font-bold hover:bg-emerald-500/20 transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4" /> {t('exportExcel')}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
          <span className="text-xs font-bold text-slate-400 uppercase">Today Cash Collection</span>
          <p className="text-2xl font-extrabold text-emeraldAcc-600">₹{metrics.todayCollectionTotal}</p>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
          <span className="text-xs font-bold text-slate-400 uppercase">Total Cash in Hand</span>
          <p className="text-2xl font-extrabold text-teal-600">₹{metrics.cashInHand}</p>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
          <span className="text-xs font-bold text-slate-400 uppercase">Verified Bank Balance</span>
          <p className="text-2xl font-extrabold text-brand-600">₹{metrics.bankBalance}</p>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
          <span className="text-xs font-bold text-slate-400 uppercase">Customer Credit Dues</span>
          <p className="text-2xl font-extrabold text-red-500">₹{metrics.totalCustomerPending}</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
        <div className="flex items-center gap-2 w-full sm:w-80 bg-slate-100 dark:bg-darkbg-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Entity, Txn Ref, or Payment Mode..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-xs text-slate-800 dark:text-slate-100 focus:outline-none w-full"
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-2xl border border-slate-200/60 dark:border-slate-800/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/80 dark:bg-darkbg-800/80 text-slate-600 dark:text-slate-300 font-extrabold uppercase border-b border-slate-200/60 dark:border-slate-800/80">
              <tr>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Entity / Party</th>
                <th className="p-3.5">Transaction Type</th>
                <th className="p-3.5">Payment Mode</th>
                <th className="p-3.5 text-right">Amount (₹)</th>
                <th className="p-3.5">Reference #</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/50">
              {filteredPayments.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-darkbg-800/50 transition-colors">
                  <td className="p-3.5 text-slate-600 dark:text-slate-400">{p.date}</td>
                  <td className="p-3.5 font-bold text-slate-800 dark:text-slate-100">{p.entity}</td>
                  <td className="p-3.5">
                    <span className={`px-2 py-0.5 rounded-md font-semibold text-[10px] ${p.type.includes('Collection') ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60' : 'bg-purple-100 text-purple-700 dark:bg-purple-950/60'}`}>
                      {p.type}
                    </span>
                  </td>
                  <td className="p-3.5 font-bold text-brand-600">{p.mode}</td>
                  <td className="p-3.5 text-right font-extrabold text-slate-900 dark:text-white">₹{p.amount}</td>
                  <td className="p-3.5 font-mono text-slate-500">{p.ref}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
