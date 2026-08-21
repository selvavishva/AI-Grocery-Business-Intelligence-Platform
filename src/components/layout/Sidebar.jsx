import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Truck,
  Receipt,
  Users,
  Building2,
  CreditCard,
  TrendingDown,
  TrendingUp,
  BookOpen,
  FileSpreadsheet,
  Bot,
  Settings,
  ShieldAlert,
  LogOut,
  Store
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ isOpen, setIsOpen }) => {
  const { t, language, setLanguage, storeProfile } = useStore();
  const { user, logout } = useAuth();

  const navGroups = [
    {
      group: language === 'ta' ? "முக்கிய பக்கங்கள்" : "CORE MODULES",
      items: [
        { path: '/', label: t('navDashboard'), icon: LayoutDashboard },
        { path: '/pos', label: t('navPOS'), icon: ShoppingCart, highlight: true },
        { path: '/inventory', label: t('navInventory'), icon: Package },
      ]
    },
    {
      group: language === 'ta' ? "பரிவர்த்தனைகள் & கணக்கு" : "TRANSACTIONS & KHATA",
      items: [
        { path: '/sales', label: t('navSales'), icon: Receipt },
        { path: '/purchases', label: t('navPurchases'), icon: Truck },
        { path: '/customers', label: t('navCustomers'), icon: Users },
        { path: '/vendors', label: t('navVendors'), icon: Building2 },
        { path: '/bills-due', label: language === 'ta' ? 'பில்கள் & நிலுவைகள்' : 'Bills & Due', icon: Receipt },
      ]
    },
    {
      group: language === 'ta' ? "கணக்கு & அறிக்கைகள்" : "ACCOUNTS & REPORTS",
      items: [
        { path: '/payments', label: t('navPayments'), icon: CreditCard },
        { path: '/expenses', label: t('navExpenses'), icon: TrendingDown },
        { path: '/accounting', label: t('navAccounting'), icon: BookOpen },
        { path: '/reports', label: t('navReports'), icon: FileSpreadsheet },
        { path: '/ai-assistant', label: t('navAI'), icon: Bot },
        { path: '/demand-prediction', label: language === 'ta' ? 'AI தேவை கணிப்பு' : 'AI Demand Prediction', icon: TrendingUp },
      ]
    },
    {
      group: language === 'ta' ? "அமைப்புகள்" : "SETTINGS",
      items: [
        { path: '/audit-logs', label: t('navAudit'), icon: ShieldAlert },
        { path: '/settings', label: t('navSettings'), icon: Settings },
      ]
    }
  ];

  return (
    <aside className={`fixed top-0 left-0 z-40 h-screen transition-transform duration-200 w-64 bg-slate-900 text-slate-100 flex flex-col justify-between ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} border-r border-slate-800 shadow-lg`}>
      <div>
        {/* Brand Bar */}
        <div className="p-3.5 border-b border-slate-800 bg-slate-950">
          <Link to="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity">
            <div className="w-8 h-8 rounded bg-brand-600 flex items-center justify-center text-white font-extrabold text-sm">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight text-white leading-tight">
                {language === 'ta' ? 'செல்வ ஸ்டோர்' : 'Selvam Store'}
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold truncate max-w-[130px]">
                {t('appSubTitle')}
              </p>
            </div>
          </Link>
        </div>

        {/* Nav Items */}
        <div className="px-2.5 py-3 overflow-y-auto max-h-[calc(100vh-140px)] space-y-3">
          {navGroups.map((grp, gIdx) => (
            <div key={gIdx} className="space-y-1">
              <p className="text-[9.5px] uppercase tracking-wider font-extrabold text-slate-400 px-2 py-1">
                {grp.group}
              </p>
              {grp.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => window.innerWidth < 1024 && setIsOpen(false)}
                    className={({ isActive }) => `
                      flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-semibold transition-all duration-150
                      ${isActive
                        ? 'bg-brand-600 text-white font-bold shadow-sm'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }
                      ${item.highlight ? 'border border-emerald-500/40 text-emerald-300' : ''}
                    `}
                  >
                    <Icon className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Language Switcher & Active User */}
      <div className="p-3 border-t border-slate-800 bg-slate-950 space-y-2 text-xs">
        <div className="flex items-center justify-between text-slate-300 font-bold">
          <span>🌐 {language === 'ta' ? 'மொழி / Language:' : 'Language:'}</span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 rounded text-xs font-extrabold ${language === 'en' ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400'}`}
            >
              English
            </button>
            <button
              onClick={() => setLanguage('ta')}
              className={`px-2 py-1 rounded text-xs font-extrabold ${language === 'ta' ? 'bg-brand-600 text-white' : 'bg-slate-800 text-slate-400'}`}
            >
              தமிழ்
            </button>
          </div>
        </div>

        {user && (
          <div className="flex items-center justify-between p-1.5 rounded bg-slate-800 border border-slate-700">
            <div className="overflow-hidden">
              <p className="font-bold text-white text-[11px] truncate">{user.name}</p>
              <span className="text-[9.5px] font-semibold text-brand-400">{user.role}</span>
            </div>
            <button onClick={logout} title={t('logout')} className="p-1 text-slate-400 hover:text-red-400">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
