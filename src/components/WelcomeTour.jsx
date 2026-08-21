import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Building2, 
  Users, 
  Truck, 
  ShoppingCart, 
  MoonStar, 
  ChevronRight, 
  ChevronLeft, 
  X,
  Play
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const WelcomeTour = () => {
  const { language } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    // Check if user has already completed the tour
    const completed = localStorage.getItem('sl_tour_completed');
    if (!completed) {
      setIsOpen(true);
    }

    // Register a global event to replay the tour later
    window.startWelcomeTour = () => {
      setCurrentStep(0);
      setIsOpen(true);
    };

    return () => {
      delete window.startWelcomeTour;
    };
  }, []);

  const handleSkipOrFinish = () => {
    localStorage.setItem('sl_tour_completed', 'true');
    setIsOpen(false);
  };

  const steps = [
    {
      titleEn: "1. Add Products (பொருட்கள் சேர்க்க)",
      titleTa: "1. பொருட்கள் சேர்க்க",
      descEn: "Add grocery products with their purchase and sales prices, barcodes, and stock levels to get alerts before items run out.",
      descTa: "உங்கள் கடை பொருட்களை அவற்றின் கொள்முதல் மற்றும் விற்பனை விலை, பார்கோடு மற்றும் குறைந்தபட்ச இருப்பு அளவுகளுடன் சேர்த்து இருப்பு தீரும் முன் எச்சரிக்கை பெறலாம்.",
      icon: Package,
      color: "bg-blue-500",
    },
    {
      titleEn: "2. Add Vendors (சரக்கு சப்ளையர்கள்)",
      titleTa: "2. சப்ளையர் சேர்க்க",
      descEn: "Keep a record of your suppliers/vendors. Track how much you bought and manage outstanding balances to avoid payment mistakes.",
      descTa: "உங்களுக்கு சரக்கு வழங்கும் சப்ளையர்களின் கணக்கை வைத்துக்கொள்ளுங்கள். அவர்களிடம் வாங்கிய சரக்கு மற்றும் கொடுக்க வேண்டிய பாக்கிகளை துல்லியமாக நிர்வகிக்கலாம்.",
      icon: Building2,
      color: "bg-amber-500",
    },
    {
      titleEn: "3. Add Customers (வாடிக்கையாளர் கடன் கணக்கு)",
      titleTa: "3. வாடிக்கையாளர் சேர்க்க",
      descEn: "Manage customer credit books (Khata) and track pending dues. Reward them with automatic loyalty points on every purchase.",
      descTa: "வாடிக்கையாளர்களின் கடன் கணக்குகளை (Khata) நிர்வகித்து, வர வேண்டிய தொகையை கண்காணிக்கலாம். ஒவ்வொரு கொள்முதலுக்கும் புள்ளிகள் வழங்கி வாடிக்கையாளர்களை கவரலாம்.",
      icon: Users,
      color: "bg-emerald-500",
    },
    {
      titleEn: "4. Record Purchases (சரக்கு கொள்முதல் பதிவு)",
      titleTa: "4. கொள்முதல் பதிவு செய்ய",
      descEn: "Add incoming wholesale stock invoices. This automatically increases your product stock count and updates vendor balances.",
      descTa: "சப்ளையர்களிடம் வாங்கிய சரக்குகளை பில் மூலம் பதிவிடவும். இது உங்கள் இருப்பு அளவை தானாகவே அதிகரித்து சப்ளையர் பாக்கியை புதுப்பிக்கும்.",
      icon: Truck,
      color: "bg-indigo-500",
    },
    {
      titleEn: "5. Record Sales (விற்பனை செய்ய)",
      titleTa: "5. விற்பனை பதிவு செய்ய",
      descEn: "Billing is super fast! Scan products or search by name. Support cash, UPI online payments, or credit (Khata) in a single click.",
      descTa: "விற்பனை பில் போடுவது மிகவும் எளிது! பொருட்களை பார்கோடு மூலமாகவோ அல்லது தேடல் மூலமாகவோ சேர்த்து ரொக்கம், UPI அல்லது கடன் மூலம் விற்பனை செய்யலாம்.",
      icon: ShoppingCart,
      color: "bg-rose-500",
    },
    {
      titleEn: "6. View Daily Summary (கடை கணக்கு அறிக்கை)",
      titleTa: "6. தினசரி கணக்கு பார்க்க",
      descEn: "Check total sales, cash in hand, online collections, expenses, and net profit with a single click before closing your shop tonight.",
      descTa: "இன்று இரவு கடையை மூடுவதற்கு முன், இன்றைய மொத்த விற்பனை, கைவசம் உள்ள ரொக்கம், UPI வசூல், செலவுகள் மற்றும் லாப விவரங்களை ஒரே கிளிக்கில் சரிபார்க்கலாம்.",
      icon: MoonStar,
      color: "bg-purple-500",
    }
  ];

  if (!isOpen) return null;

  const current = steps[currentStep];
  const IconComponent = current.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <div className="flex items-center gap-2 text-slate-800 dark:text-white">
            <span className="font-extrabold text-sm tracking-tight">
              {language === 'ta' ? '✨ புதிய பயனர் வழிகாட்டி' : '✨ First-Time Welcome Tour'}
            </span>
          </div>
          <button 
            onClick={handleSkipOrFinish}
            className="p-1 rounded-full text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 flex-1 flex flex-col items-center text-center space-y-4">
          <div className={`w-16 h-16 rounded-2xl ${current.color} flex items-center justify-center text-white shadow-lg transform transition-transform duration-300 hover:scale-105`}>
            <IconComponent className="w-9 h-9" />
          </div>

          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {language === 'ta' ? current.titleTa : current.titleEn}
          </h3>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            {language === 'ta' ? current.descTa : current.descEn}
          </p>

          {/* Progress Indicator */}
          <div className="flex items-center justify-center gap-1.5 pt-2">
            {steps.map((_, idx) => (
              <span 
                key={idx}
                className={`h-2 rounded-full transition-all duration-300 ${idx === currentStep ? 'w-6 bg-brand-600' : 'w-2 bg-slate-300 dark:bg-slate-700'}`}
              />
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between">
          <button 
            onClick={handleSkipOrFinish}
            className="px-4 py-2 font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white text-xs"
          >
            {language === 'ta' ? 'தவிர் (Skip)' : 'Skip Tour'}
          </button>

          <div className="flex gap-2">
            {currentStep > 0 && (
              <button 
                onClick={() => setCurrentStep(prev => prev - 1)}
                className="px-3.5 py-2 font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center gap-1 text-xs"
              >
                <ChevronLeft className="w-4 h-4" /> {language === 'ta' ? 'முந்தைய' : 'Back'}
              </button>
            )}

            {currentStep < steps.length - 1 ? (
              <button 
                onClick={() => setCurrentStep(prev => prev + 1)}
                className="px-4 py-2 font-bold bg-brand-600 hover:bg-brand-700 text-white rounded-lg flex items-center gap-1 text-xs shadow-md shadow-brand-600/20"
              >
                {language === 'ta' ? 'அடுத்தது' : 'Next'} <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button 
                onClick={handleSkipOrFinish}
                className="px-5 py-2 font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center gap-1 text-xs shadow-md shadow-emerald-600/20 animate-pulse"
              >
                {language === 'ta' ? 'முடி (Start App)' : 'Get Started!'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
