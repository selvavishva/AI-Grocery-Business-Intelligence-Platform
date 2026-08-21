import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Sun,
  Moon,
  Bell,
  Search,
  Shield,
  Store,
  Zap,
  MoonStar
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';

export const Header = ({ toggleSidebar, onOpenNightlySummary }) => {
  const { darkMode, setDarkMode, t, language, setLanguage, products, customers, sales, storeProfile, metrics } = useStore();
  const { user, switchRoleDemo } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleSelector, setShowRoleSelector] = useState(false);

  // Global Search Filters
  const filteredProducts = searchQuery.trim() ? products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.barcode.includes(searchQuery) ||
    p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 4) : [];

  const filteredCustomers = searchQuery.trim() ? customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  ).slice(0, 3) : [];

  const lowStockItems = products.filter(p => p.currentStock <= p.minimumStock);

  return (
    <header className="sticky top-0 z-30 h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-4 flex items-center justify-between shadow-sm">
      {/* Mobile Toggle & Branch Identifier */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-1.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to="/" className="flex items-center gap-1.5 px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 border text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-brand-600 transition-colors">
          <Store className="w-3.5 h-3.5 text-brand-600 shrink-0" />
          <span>{language === 'ta' ? 'செல்வ ஸ்டோர் (Selvam Store)' : 'Selvam Store'}</span>
        </Link>

        {/* Search */}
        <div className="relative hidden sm:block">
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-2.5 py-1 w-44 md:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder={t('search')}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchModal(true);
              }}
              onFocus={() => setShowSearchModal(true)}
              className="bg-transparent border-none text-xs text-slate-800 dark:text-slate-100 focus:outline-none w-full font-medium"
            />
          </div>

          {showSearchModal && searchQuery.trim() && (
            <div className="absolute top-10 left-0 w-80 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg shadow-xl p-3 z-50 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b pb-1 font-bold text-slate-400 text-[10px]">
                <span>{language === 'ta' ? 'தேடல் முடிவுகள்' : 'SEARCH RESULTS'}</span>
                <button onClick={() => setShowSearchModal(false)} className="text-slate-500">{t('close')}</button>
              </div>

              {filteredProducts.map(p => (
                <div key={p.id} onClick={() => { navigate('/inventory'); setShowSearchModal(false); }} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex justify-between">
                  <span className="font-bold">{p.name}</span>
                  <span className="font-mono text-emerald-600 font-bold">₹{p.sellingPrice}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Center/Right Actions & Nightly Closing Button */}
      <div className="flex items-center gap-2">
        {/* Nightly Shop Closing Trigger */}
        <button
          onClick={onOpenNightlySummary}
          className="px-2.5 py-1.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm"
          title={t('nightlyClosingTitle')}
        >
          <MoonStar className="w-3.5 h-3.5" />
          <span className="hidden md:inline">{t('nightlySummaryBtn')}</span>
        </button>

        {/* Language Switcher Button */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 border p-0.5 rounded text-xs">
          <button
            onClick={() => setLanguage('en')}
            className={`px-1.5 py-0.5 rounded font-extrabold text-[11px] ${language === 'en' ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
          >
            EN
          </button>
          <button
            onClick={() => setLanguage('ta')}
            className={`px-1.5 py-0.5 rounded font-extrabold text-[11px] ${language === 'ta' ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}
          >
            தமிழ்
          </button>
        </div>

        {/* Theme Switcher */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-1.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-1.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <Bell className="w-4 h-4" />
            {lowStockItems.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-9 w-72 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded shadow-xl p-3 z-50 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b pb-1 font-bold">
                <span>{t('lowStockAlerts')}</span>
                <span className="bg-red-500 text-white text-[10px] px-1.5 rounded font-bold">{lowStockItems.length}</span>
              </div>
              {lowStockItems.length > 0 ? (
                <p className="text-slate-600 dark:text-slate-400 text-[11px]">
                  ⚠️ {lowStockItems.slice(0, 3).map(i => i.name).join(', ')}...
                </p>
              ) : (
                <p className="text-slate-400 text-[11px]">All items in stock.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
