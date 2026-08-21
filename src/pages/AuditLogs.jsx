import React, { useState } from 'react';
import { ShieldAlert, Search, Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AuditLogs = () => {
  const { auditLogs } = useStore();
  const [search, setSearch] = useState('');

  const filteredLogs = auditLogs.filter(l =>
    l.action.toLowerCase().includes(search.toLowerCase()) ||
    l.userName.toLowerCase().includes(search.toLowerCase()) ||
    l.module.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-brand-500" /> Security Audit Logs & System Activity Trail
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Immutable log of all user actions, sales invoices, stock adjustments, and administrative overrides.
          </p>
        </div>
      </div>

      <div className="glass-panel p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
        <div className="flex items-center gap-2 w-full sm:w-80 bg-slate-100 dark:bg-darkbg-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Filter logs by User, Action, or Module..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-xs text-slate-800 dark:text-slate-100 focus:outline-none w-full"
          />
        </div>
      </div>

      <div className="glass-panel rounded-2xl border border-slate-200/60 dark:border-slate-800/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/80 dark:bg-darkbg-800/80 text-slate-600 dark:text-slate-300 font-extrabold uppercase border-b border-slate-200/60 dark:border-slate-800/80">
              <tr>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">User Name</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Module</th>
                <th className="p-3.5">Action Executed</th>
                <th className="p-3.5">Details</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/50">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-darkbg-800/50 transition-colors">
                  <td className="p-3.5 font-mono text-slate-500">{log.timestamp}</td>
                  <td className="p-3.5 font-bold text-slate-800 dark:text-slate-100">{log.userName}</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 dark:bg-blue-950/60 font-semibold text-[10px]">
                      {log.role}
                    </span>
                  </td>
                  <td className="p-3.5 font-semibold text-slate-600 dark:text-slate-400">{log.module}</td>
                  <td className="p-3.5 font-bold text-brand-600 dark:text-brand-400">{log.action}</td>
                  <td className="p-3.5 text-slate-500 italic">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
