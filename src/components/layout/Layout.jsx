import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { WelcomeTour } from '../WelcomeTour';
import { 
  MoonStar, 
  ShoppingCart, 
  DollarSign, 
  Wallet, 
  QrCode, 
  TrendingDown, 
  Users, 
  Building2, 
  AlertTriangle, 
  PieChart, 
  CheckCircle 
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const Breadcrumbs = () => {
  const location = useLocation();
  const { language } = useStore();

  const pathnames = location.pathname.split('/').filter(x => x);

  const routeLabels = {
    pos: { en: 'New Sale Entry', ta: 'புதிய விற்பனை பதிவு' },
    inventory: { en: 'Products & Stock', ta: 'பொருட்கள் & இருப்பு' },
    purchases: { en: 'Purchases', ta: 'கொள்முதல்' },
    sales: { en: 'Sales Register', ta: 'விற்பனை பதிவேடு' },
    customers: { en: 'Customer Khata', ta: 'வாடிக்கையாளர் கடன் கணக்கு' },
    vendors: { en: 'Vendor Dues', ta: 'சப்ளையர் பாக்கி' },
    payments: { en: 'Payments Register', ta: 'பணப்பரிவர்த்தனைகள்' },
    expenses: { en: 'Expenses', ta: 'செலவுகள்' },
    accounting: { en: 'Daybook & Cash', ta: 'தினசரி பதிவேடு & ரொக்கம்' },
    reports: { en: 'Reports', ta: 'அறிக்கைகள்' },
    'ai-assistant': { en: 'AI Assistant', ta: 'கடை உதவி AI' },
    'demand-prediction': { en: 'AI Demand Prediction', ta: 'AI தேவை கணிப்பு' },
    'audit-logs': { en: 'Audit Logs', ta: 'செயல்பாட்டு பதிவுகள்' },
    settings: { en: 'Settings', ta: 'அமைப்புகள்' },
    'bills-due': { en: 'Bills & Due', ta: 'பில்கள் & நிலுவைகள்' }
  };

  return (
    <nav className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 dark:text-slate-500 py-1.5 bg-white dark:bg-slate-900 px-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm w-fit transition-all duration-150 select-none">
      <Link to="/" className="hover:text-brand-600 transition-colors uppercase tracking-wider">
        {language === 'ta' ? 'முகப்பு (Dashboard)' : 'Dashboard'}
      </Link>
      {pathnames.map((value, index) => {
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const labelObj = routeLabels[value];
        const label = labelObj ? (language === 'ta' ? labelObj.ta : labelObj.en) : value;

        return (
          <React.Fragment key={to}>
            <span className="text-slate-300 dark:text-slate-700 font-bold font-mono">&gt;</span>
            {isLast ? (
              <span className="text-slate-800 dark:text-slate-200 font-black uppercase tracking-wider">{label}</span>
            ) : (
              <Link to={to} className="hover:text-brand-600 transition-colors uppercase tracking-wider">
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

// Global Success/Error/Loading Overlay Dialog
const ActionStatusModal = ({ status, onClose }) => {
  const navigate = useNavigate();
  const { language } = useStore();

  if (!status) return null;

  const { type, title, description, message, details, actions, retryCallback } = status;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      {type === 'loading' && (
        <div className="w-64 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 p-6 rounded-2xl shadow-2xl flex flex-col items-center justify-center space-y-4 animate-fadeIn select-none">
          <div className="w-12 h-12 rounded-full border-4 border-slate-100 dark:border-slate-800 border-t-brand-600 animate-spin"></div>
          <p className="font-extrabold text-xs text-slate-800 dark:text-slate-100 text-center animate-pulse">
            {message || (language === 'ta' ? 'செயலாக்குகிறது...' : 'Processing...')}
          </p>
        </div>
      )}

      {type === 'success' && (
        <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-2xl space-y-5 animate-scaleIn text-xs font-semibold text-slate-800 dark:text-slate-200 select-none">
          <div className="flex flex-col items-center justify-center space-y-2 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 flex items-center justify-center border border-emerald-150 animate-bounce">
              <CheckCircle className="w-7 h-7 text-emerald-650" />
            </div>
            <div>
              <h3 className="text-[13px] font-black text-slate-900 dark:text-white uppercase tracking-wide">
                {title}
              </h3>
              {description && <p className="text-[10px] text-slate-400 font-bold mt-0.5">{description}</p>}
            </div>
          </div>

          {details && (
            <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2 font-mono">
              {Object.entries(details).map(([key, val]) => (
                <div key={key} className="flex justify-between items-center text-[10px] gap-2">
                  <span className="text-slate-400 font-bold shrink-0">{key}:</span>
                  <span className="text-slate-800 dark:text-slate-200 font-black text-right truncate">{val}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            {actions && actions.map((act, index) => (
              <button
                key={index}
                onClick={() => {
                  onClose();
                  if (act.path) navigate(act.path);
                  if (act.action === 'reset' && window.resetOcrFormState) {
                    window.resetOcrFormState();
                  }
                }}
                className={`w-full py-2.5 rounded-xl font-black text-center text-xs transition-all ${
                  index === 0
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-600/10 hover:bg-brand-700'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-355 border hover:bg-slate-200'
                }`}
              >
                {act.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {type === 'error' && (
        <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-2xl space-y-4 animate-scaleIn text-xs font-semibold text-slate-800 dark:text-slate-200 select-none">
          <div className="flex flex-col items-center justify-center space-y-2 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/20 text-rose-600 flex items-center justify-center border border-rose-200 animate-pulse">
              <AlertTriangle className="w-7 h-7 text-rose-650" />
            </div>
            <div>
              <h3 className="text-[13px] font-black text-rose-600 uppercase tracking-wide">
                {title}
              </h3>
            </div>
          </div>

          <p className="text-[10.5px] text-slate-500 dark:text-slate-400 text-center leading-relaxed font-bold">
            {message}
          </p>

          <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => {
                onClose();
                if (retryCallback) retryCallback();
              }}
              className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-center shadow-md shadow-rose-600/10"
            >
              {language === 'ta' ? 'மீண்டும் முயற்சி' : 'Retry'}
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-100 border text-slate-700 dark:bg-slate-850 dark:text-slate-300 font-bold text-center hover:bg-slate-200"
            >
              {language === 'ta' ? 'ரத்து' : 'Cancel'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNightlyModal, setShowNightlyModal] = useState(false);
  const { metrics, t, storeProfile, language, actionStatus, setActionStatus } = useStore();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex">
      {/* Global animated actions loader / overlay dialog */}
      <ActionStatusModal status={actionStatus} onClose={() => setActionStatus(null)} />

      {/* Welcome Onboarding Tour */}
      <WelcomeTour />

      {/* Sticky Navigation Sidebar */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Sidebar Backdrop Overlay on Mobile */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64 transition-all duration-200">
        <Header
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onOpenNightlySummary={() => setShowNightlyModal(true)}
        />

        <main className="flex-1 p-3 sm:p-4 lg:p-6 max-w-7xl mx-auto w-full space-y-4">
          <Breadcrumbs />
          {children}
        </main>
      </div>

      {/* NIGHTLY SHOP CLOSING SUMMARY MODAL */}
      {showNightlyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 p-6 rounded-lg border border-slate-300 dark:border-slate-700 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                  <MoonStar className="w-5 h-5 text-emerald-600" /> {t('nightlyClosingTitle')}
                </h3>
                <p className="text-slate-550 dark:text-slate-400 font-bold">{t('nightlyClosingSub')} ({new Date().toLocaleDateString()})</p>
              </div>
              <button onClick={() => setShowNightlyModal(false)} className="text-slate-400 font-bold text-base">✕</button>
            </div>

            {/* 10 Core Questions Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-bold">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border">
                <span className="font-bold text-slate-600 dark:text-slate-400 block text-[11px]">1. {t('todaySales')}</span>
                <p className="text-lg font-mono font-extrabold text-slate-900 dark:text-white">₹{metrics.todaySalesTotal.toLocaleString()}</p>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-250">
                <span className="font-bold text-emerald-800 dark:text-emerald-300 block text-[11px]">2. {t('todayCollection')}</span>
                <p className="text-lg font-mono font-extrabold text-emerald-700 dark:text-emerald-400">₹{metrics.todayCollectionTotal.toLocaleString()}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border">
                <span className="font-bold text-slate-600 dark:text-slate-400 block text-[11px]">3. {t('todayCash')}</span>
                <p className="text-base font-mono font-bold text-slate-900 dark:text-white">₹{metrics.cashInHand.toLocaleString()}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border">
                <span className="font-bold text-slate-600 dark:text-slate-400 block text-[11px]">4. {t('todayUPI')}</span>
                <p className="text-base font-mono font-bold text-brand-600">₹{metrics.bankBalance.toLocaleString()}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border">
                <span className="font-bold text-slate-600 dark:text-slate-400 block text-[11px]">5. {t('todayPurchase')}</span>
                <p className="text-base font-mono font-bold text-slate-900 dark:text-white">₹{metrics.todayPurchaseTotal.toLocaleString()}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border">
                <span className="font-bold text-slate-600 dark:text-slate-400 block text-[11px]">6. {t('todayExpenses')}</span>
                <p className="text-base font-mono font-bold text-rose-600">₹{metrics.todayExpensesTotal.toLocaleString()}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border">
                <span className="font-bold text-slate-600 dark:text-slate-400 block text-[11px]">7. {t('customerPending')}</span>
                <p className="text-base font-mono font-bold text-red-650">₹{metrics.totalCustomerPending.toLocaleString()}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border">
                <span className="font-bold text-slate-600 dark:text-slate-400 block text-[11px]">8. {t('vendorOutstanding')}</span>
                <p className="text-base font-mono font-bold text-amber-600">₹{metrics.totalVendorOutstanding.toLocaleString()}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border">
                <span className="font-bold text-slate-600 dark:text-slate-400 block text-[11px]">9. {t('lowStockAlerts')}</span>
                <p className="text-base font-mono font-bold text-red-650">{metrics.lowStockCount} items</p>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-300">
                <span className="font-bold text-emerald-900 dark:text-emerald-250 block text-[11px]">10. {t('netProfit')}</span>
                <p className="text-xl font-mono font-extrabold text-emerald-800 dark:text-emerald-300">₹{metrics.netProfitTotal.toLocaleString()}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t">
              <button
                onClick={() => setShowNightlyModal(false)}
                className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs shadow-md shadow-emerald-700/10"
              >
                ✓ {language === 'ta' ? 'இன்றைய வியாபாரம் சரிபார்க்கப்பட்டது (Close & Confirm)' : 'Confirm Nightly Summary & Lock Shop'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
