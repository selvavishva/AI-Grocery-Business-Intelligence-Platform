import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Store, Database, Save, Download, Archive, RefreshCw, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Settings = () => {
  const { storeProfile, setStoreProfile, language, setLanguage, t, mongoDb, refreshLocalStates } = useStore();

  const [profileData, setProfileData] = useState(storeProfile);
  const [archiveStats, setArchiveStats] = useState({ sales: { active: 0, archived: 0 }, purchases: { active: 0, archived: 0 }, expenses: { active: 0, archived: 0 }, totalActive: 0, totalArchived: 0 });
  const [archivedMonths, setArchivedMonths] = useState([]);

  // Load archive statistics
  const loadArchiveStats = () => {
    if (mongoDb) {
      setArchiveStats(mongoDb.getArchiveStats());

      // Get months present in archived stores
      const months = new Set();
      const allArchived = [
        ...(mongoDb.sales.archivedDocuments || []),
        ...(mongoDb.purchases.archivedDocuments || []),
        ...(mongoDb.expenses.archivedDocuments || [])
      ];

      allArchived.forEach(doc => {
        if (doc.date) {
          months.add(doc.date.substring(0, 7)); // get YYYY-MM
        }
      });

      setArchivedMonths(Array.from(months).sort().reverse());
    }
  };

  useEffect(() => {
    loadArchiveStats();
  }, [mongoDb]);

  const handleSave = (e) => {
    e.preventDefault();
    setStoreProfile(profileData);
    alert(`✅ ${language === 'ta' ? 'அமைப்புகள் வெற்றிகரமாக சேமிக்கப்பட்டது!' : 'Settings saved successfully!'}`);
  };

  // Run Manual Archiving Daemon
  const handleArchiveNow = async () => {
    if (window.confirm(language === 'ta' ? '6 மாதங்களுக்கு முந்தைய அனைத்து பழைய பதிவுகளையும் காப்பகத்திற்கு நகர்த்தவா?' : 'Do you want to archive all transaction records older than 6 months now?')) {
      const count = await mongoDb.archiveOlderData();
      refreshLocalStates();
      loadArchiveStats();
      alert(`✅ ${language === 'ta' ? `${count} பழைய கணக்குகள் காப்பகம் செய்யப்பட்டன!` : `Archived ${count} older transactions successfully!`}`);
    }
  };

  // Restore Month Partition
  const handleRestoreMonth = async (monthStr) => {
    const message = language === 'ta'
      ? `"${monthStr}" மாதத்திற்கான காப்பகப் பதிவுகளை மீட்டெடுக்க விரும்புகிறீர்களா? (இவை மீண்டும் தினசரி கணக்கு மற்றும் பில் விவரங்களில் சேர்க்கப்படும்)`
      : `Do you want to restore all archived transactions for the month of "${monthStr}" back to active database?`;

    if (window.confirm(message)) {
      const count = await mongoDb.restoreMonth(monthStr);
      refreshLocalStates();
      loadArchiveStats();
      alert(`✅ ${language === 'ta' ? `மாதம் ${monthStr}-இன் ${count} கணக்குகள் வெற்றிகரமாக மீட்டெடுக்கப்பட்டன!` : `Restored ${count} transactions for ${monthStr} successfully!`}`);
    }
  };

  const handleExportBackup = () => {
    // Pack up all database documents
    const backupData = {
      storeProfile,
      products: mongoDb.products.find(),
      customers: mongoDb.customers.find(),
      vendors: mongoDb.vendors.find(),
      sales: [...mongoDb.sales.documents, ...mongoDb.sales.archivedDocuments],
      purchases: [...mongoDb.purchases.documents, ...mongoDb.purchases.archivedDocuments],
      expenses: [...mongoDb.expenses.documents, ...mongoDb.expenses.archivedDocuments],
      tasks: mongoDb.tasks.find(),
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SelvamStore_MongoDB_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  return (
    <div className="space-y-4 max-w-3xl text-xs font-semibold">
      {/* Title */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm">
        <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2 uppercase tracking-wide">
          <SettingsIcon className="w-5.5 h-5.5 text-brand-600" /> {t('navSettings')}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">
          {language === 'ta' ? 'கடை பெயர், மொழி, தரவு காப்பகம் மற்றும் பேக்கப் அமைப்புகள்' : 'Configure store profile, language, data archiving, and database backups.'}
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        {/* Language Selection */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-3 shadow-sm">
          <h3 className="font-black text-sm text-slate-800 dark:text-slate-100 uppercase tracking-wide">
            🌐 {language === 'ta' ? 'செயலி மொழி (Application Language)' : 'Application Language'}
          </h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-4 py-2.5 rounded-xl font-extrabold text-xs border transition-all ${language === 'en' ? 'bg-brand-600 text-white border-brand-700 shadow-sm' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'}`}
            >
              English (ஆங்கிலம்)
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ta')}
              className={`px-4 py-2.5 rounded-xl font-extrabold text-xs border transition-all ${language === 'ta' ? 'bg-brand-600 text-white border-brand-700 shadow-sm' : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'}`}
            >
              தமிழ் (Tamil)
            </button>
          </div>
        </div>

        {/* Store Profile */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-3.5 shadow-sm">
          <h3 className="font-black text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wide">
            <Store className="w-5.5 h-5.5 text-brand-600" /> {language === 'ta' ? 'கடை விபரங்கள்' : 'Store Profile'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{language === 'ta' ? 'கடை பெயர்:' : 'Store Name:'} *</label>
              <input
                type="text"
                required
                value={profileData.name}
                onChange={e => setProfileData({ ...profileData, name: e.target.value })}
                className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none text-xs font-black"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thGSTIN')}:</label>
              <input
                type="text"
                value={profileData.gstin}
                onChange={e => setProfileData({ ...profileData, gstin: e.target.value })}
                className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none text-xs font-mono font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thPhone')}:</label>
              <input
                type="text"
                value={profileData.phone}
                onChange={e => setProfileData({ ...profileData, phone: e.target.value })}
                className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none text-xs font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">{t('thAddress')}:</label>
              <input
                type="text"
                value={profileData.address}
                onChange={e => setProfileData({ ...profileData, address: e.target.value })}
                className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none text-xs font-bold"
              />
            </div>
          </div>
        </div>

        {/* Database Archiving & Month Partition */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-4 shadow-sm">
          <h3 className="font-black text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wide">
            <Archive className="w-5.5 h-5.5 text-brand-600" /> {language === 'ta' ? 'தரவு காப்பகம் (Data Archiving)' : 'Database Archive & Restoration'}
          </h3>
          <p className="text-slate-500 font-bold leading-relaxed">
            {language === 'ta' 
              ? 'இருப்பு மற்றும் அறிக்கைகள் வேகமாக இயங்குவதற்கு 6 மாதத்திற்கு முந்தைய பழைய பரிவர்த்தனைகள் தானாகவே காப்பகம் (archived) செய்யப்படுகிறது. அவற்றை இங்கு மீட்டெடுக்கலாம்.'
              : 'By default, the register keeps the last 6 months of active data. Older records are compressed and archived to keep query speeds fast. You can restore archived months below.'}
          </p>

          {/* Database stats summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="text-center">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase">{language === 'ta' ? 'சமீபத்திய கணக்குகள் (Hot Data)' : 'Active Hot Store Records'}</span>
              <p className="text-2xl font-black font-mono text-emerald-700 dark:text-emerald-400 mt-1">{archiveStats.totalActive} {language === 'ta' ? 'பதிவுகள்' : 'docs'}</p>
            </div>
            <div className="text-center">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase">{language === 'ta' ? 'காப்பகத்தில் உள்ளவை (Cold Data)' : 'Archived Cold Store'}</span>
              <p className="text-2xl font-black font-mono text-slate-600 dark:text-slate-400 mt-1">{archiveStats.totalArchived} {language === 'ta' ? 'பதிவுகள்' : 'docs'}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleArchiveNow}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 font-extrabold text-xs flex items-center gap-1.5"
            >
              <Archive className="w-4 h-4" /> {language === 'ta' ? 'இப்போதே காப்பகம் செய்க' : 'Run Auto-Archive Now'}
            </button>
          </div>

          {/* List of Archived Months */}
          <div className="space-y-2">
            <span className="text-[10px] text-slate-400 uppercase font-extrabold tracking-wider">{language === 'ta' ? 'காப்பகப்படுத்தப்பட்ட மாதங்கள்:' : 'Available Archived Months:'}</span>
            {archivedMonths.length === 0 ? (
              <div className="flex items-center gap-1.5 text-slate-400 py-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-dashed">
                <AlertCircle className="w-4.5 h-4.5" />
                <span>{language === 'ta' ? 'காப்பகத்தில் பழைய மாதங்கள் எதுவும் இல்லை.' : 'No archived past month partitions found.'}</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {archivedMonths.map(month => (
                  <div key={month} className="p-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 flex items-center justify-between">
                    <span className="font-mono font-black text-slate-800 dark:text-slate-200">{month}</span>
                    <button
                      type="button"
                      onClick={() => handleRestoreMonth(month)}
                      className="px-2 py-1 rounded bg-brand-600 text-white font-extrabold text-[10px] hover:bg-brand-700"
                    >
                      {language === 'ta' ? 'மீட்டெடு' : 'Restore'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Database JSON Backup */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-3 shadow-sm">
          <h3 className="font-black text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5 uppercase tracking-wide">
            <Database className="w-5.5 h-5.5 text-purple-600" /> {language === 'ta' ? 'கணினி காப்பு நகல் (JSON Export)' : 'JSON Database Backup'}
          </h3>
          <p className="text-slate-500 font-bold leading-relaxed">
            {language === 'ta' 
              ? 'உங்கள் கடையின் அனைத்து கணக்குகள், பில்கள் மற்றும் பொருட்களின் பாதுகாப்பான காப்பு நகலை (.json கோப்பாக) கணினியில் சேமித்து வைக்கலாம்.' 
              : 'Export full backup of all store items, customer credit, and sales ledgers as a JSON file.'}
          </p>

          <button
            type="button"
            onClick={handleExportBackup}
            className="px-4 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-extrabold flex items-center gap-1.5 text-xs shadow-md shadow-purple-600/10"
          >
            <Download className="w-4 h-4" /> {language === 'ta' ? 'காப்பு நகல் பதிவிறக்கு (JSON)' : 'Download Backup File (.json)'}
          </button>
        </div>

        {/* Save settings button */}
        <div className="flex justify-end pt-3">
          <button type="submit" className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-brand-600/15">
            <Save className="w-4.5 h-4.5" /> {t('save')}
          </button>
        </div>
      </form>
    </div>
  );
};
