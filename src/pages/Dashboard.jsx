import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  DollarSign,
  CreditCard,
  Building2,
  Users,
  Wallet,
  Landmark,
  Plus,
  Minus,
  TrendingDown,
  TrendingUp,
  FileText,
  Clock,
  CheckSquare,
  Square,
  HelpCircle,
  ArrowUpRight,
  ArrowDownLeft,
  X,
  PlusCircle,
  AlertTriangle,
  RotateCcw,
  Zap,
  UserPlus
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell, 
  Legend,
  LineChart,
  Line
} from 'recharts';

export const Dashboard = () => {
  const { 
    metrics, 
    t, 
    sales, 
    purchases, 
    expenses, 
    customers, 
    vendors, 
    tasks, 
    addTask, 
    toggleTaskComplete, 
    deleteTask,
    addSaleInvoice,
    addPurchaseInvoice,
    addExpense,
    recordVendorPayment,
    recordCustomerCollection,
    language 
  } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Loading indicator for skeleton simulation
  const [loading, setLoading] = useState(true);

  // Local state for demo tasks
  const [localDemoTasks, setLocalDemoTasks] = useState([
    { _id: 't_demo_1', text: 'Collect ₹2,500 from Kumar', completed: false },
    { _id: 't_demo_2', text: 'Pay ₹5,000 to ITC Distributor', completed: false },
    { _id: 't_demo_3', text: 'Restock Cooking Oil', completed: false }
  ]);

  // Form states for Quick Modals
  const [activeModal, setActiveModal] = useState(null); // 'receive' | 'pay' | 'expense'
  const [taskInput, setTaskInput] = useState('');
  const [receiveForm, setReceiveForm] = useState({ customerId: '', amount: '', mode: 'Cash', ref: '' });
  const [payForm, setPayForm] = useState({ vendorId: '', amount: '', mode: 'Cash', ref: '' });
  const [expenseForm, setExpenseForm] = useState({ title: '', category: 'Transport & Freight (போக்குவரத்து)', amount: '', mode: 'Cash' });

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 700);
    return () => clearTimeout(timer);
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];

  // Determine if database has active transactional data
  const isDemo = sales.length === 0 && purchases.length === 0 && expenses.length === 0;

  // Compute actual values if database contains entries, otherwise load demo figures
  const displaySalesTotal = isDemo ? 18450 : metrics.todaySalesTotal;
  const displayPurchaseTotal = isDemo ? 12300 : metrics.todayPurchaseTotal;
  const displayExpensesTotal = isDemo ? 1250 : metrics.todayExpensesTotal;

  // Cash and Online distributions
  const todayCashCollection = sales.filter(s => s.date === todayStr && s.paymentMode === 'Cash').reduce((acc, s) => acc + (s.paidAmount || 0), 0);
  const todayOnlineCollection = sales.filter(s => s.date === todayStr && s.paymentMode !== 'Cash').reduce((acc, s) => acc + (s.paidAmount || 0), 0);

  const displayCashCollection = isDemo ? 10200 : todayCashCollection;
  const displayOnlineCollection = isDemo ? 8250 : todayOnlineCollection;
  const displayCustomerPending = isDemo ? 14500 : metrics.totalCustomerPending;
  const displayVendorDue = isDemo ? 21800 : metrics.totalVendorOutstanding;
  const displayProfit = isDemo ? 4900 : (displaySalesTotal - displayPurchaseTotal - displayExpensesTotal);
  const displayLowStock = isDemo ? 7 : metrics.lowStockCount;

  // Tasks actions
  const displayTasks = isDemo ? localDemoTasks : tasks;

  const handleToggleTask = (id) => {
    if (isDemo) {
      setLocalDemoTasks(prev => prev.map(t => t._id === id ? { ...t, completed: !t.completed } : t));
    } else {
      toggleTaskComplete(id);
    }
  };

  const handleDeleteTask = (id) => {
    if (isDemo) {
      setLocalDemoTasks(prev => prev.filter(t => t._id !== id));
    } else {
      deleteTask(id);
    }
  };

  // Recent Transactions computation
  const recentTransactions = isDemo
    ? [
        { id: 'demo_1', time: '10:15 AM', type: 'Sale', label: 'Sale', details: 'Customer: Ravi', amount: 850, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' },
        { id: 'demo_2', time: '11:30 AM', type: 'Purchase', label: 'Purchase', details: 'Vendor: Aachi Distributor', amount: 5200, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/20' },
        { id: 'demo_3', time: '01:15 PM', type: 'Expense', label: 'Expense', details: 'Transport', amount: 150, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/20' }
      ]
    : [
        ...sales.map(s => ({ id: s.id || s._id, time: s.time || '12:00', type: 'Sale', label: 'Sale', details: `Customer: ${s.customerName || 'Walk-in'}`, amount: s.grandTotal, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' })),
        ...purchases.map(p => ({ id: p.id || p._id, time: '12:00', type: 'Purchase', label: 'Purchase', details: `Vendor: ${p.vendorName}`, amount: p.grandTotal, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/20' })),
        ...expenses.map(e => ({ id: e.id || e._id, time: '12:00', type: 'Expense', label: 'Expense', details: `${e.title} (${e.category})`, amount: e.amount, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/20' }))
      ]
        .sort((a, b) => b.id - a.id)
        .slice(0, 3);

  // Form submits for quick collection modals
  const handleReceiveSubmit = (e) => {
    e.preventDefault();
    if (!receiveForm.customerId || !receiveForm.amount) {
      alert('Please fill all fields');
      return;
    }
    recordCustomerCollection(receiveForm.customerId, null, Number(receiveForm.amount), receiveForm.mode, receiveForm.ref || 'Quick Collect', todayStr, user);
    setReceiveForm({ customerId: '', amount: '', mode: 'Cash', ref: '' });
    setActiveModal(null);
  };

  const handlePaySubmit = (e) => {
    e.preventDefault();
    if (!payForm.vendorId || !payForm.amount) {
      alert('Please fill all fields');
      return;
    }
    recordVendorPayment(payForm.vendorId, null, Number(payForm.amount), payForm.mode, payForm.ref || 'Quick Pay', todayStr, user);
    setPayForm({ vendorId: '', amount: '', mode: 'Cash', ref: '' });
    setActiveModal(null);
  };

  const handleExpenseSubmit = (e) => {
    e.preventDefault();
    if (!expenseForm.title || !expenseForm.amount) {
      alert('Please fill all fields');
      return;
    }
    addExpense({
      title: expenseForm.title,
      category: expenseForm.category,
      amount: Number(expenseForm.amount),
      paymentMode: expenseForm.mode,
      date: todayStr
    }, user);
    setExpenseForm({ title: '', category: 'Transport & Freight (போக்குவரத்து)', amount: '', mode: 'Cash' });
    setActiveModal(null);
  };

  // Recharts Graph Datasets
  const weeklySalesData = isDemo 
    ? [
        { name: 'Mon', sales: 12000 },
        { name: 'Tue', sales: 14000 },
        { name: 'Wed', sales: 15500 },
        { name: 'Thu', sales: 18450 },
        { name: 'Fri', sales: 17000 },
        { name: 'Sat', sales: 21000 },
        { name: 'Sun', sales: 19500 },
      ]
    : (() => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return Array.from({ length: 7 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const dateStr = d.toISOString().split('T')[0];
          const total = sales.filter(s => s.date === dateStr).reduce((acc, s) => acc + s.grandTotal, 0);
          return { name: days[d.getDay()], sales: total };
        }).reverse();
      })();

  const monthlyProfitData = isDemo 
    ? [
        { name: 'Jan', profit: 22000 },
        { name: 'Feb', profit: 28005 },
        { name: 'Mar', profit: 24500 },
        { name: 'Apr', profit: 31050 },
        { name: 'May', profit: 36000 },
        { name: 'Jun', profit: 45000 },
      ]
    : [
        { name: 'Jan', profit: 22000 },
        { name: 'Feb', profit: 28005 },
        { name: 'Mar', profit: 24500 },
        { name: 'Apr', profit: 31050 },
        { name: 'May', profit: 36000 },
        { name: 'Jun', profit: Math.max(1000, displayProfit * 10) },
      ];

  const collectionData = [
    { name: 'Cash', value: displayCashCollection },
    { name: 'Online', value: displayOnlineCollection }
  ];

  const topProductsData = isDemo
    ? [
        { name: 'Ponni Rice', qty: 120 },
        { name: 'Sugar', qty: 95 },
        { name: 'Cooking Oil', qty: 80 },
        { name: 'Biscuits', qty: 75 },
        { name: 'Nandini Milk', qty: 60 }
      ]
    : (() => {
        const counts = {};
        sales.forEach(s => {
          if (s.items) {
            s.items.forEach(it => {
              counts[it.productName] = (counts[it.productName] || 0) + it.qty;
            });
          }
        });
        const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
        if (sorted.length === 0) {
          return [
            { name: 'Ponni Rice', qty: 120 },
            { name: 'Sugar', qty: 95 },
            { name: 'Cooking Oil', qty: 80 },
            { name: 'Biscuits', qty: 75 },
            { name: 'Nandini Milk', qty: 60 }
          ];
        }
        return sorted.map(([name, qty]) => ({ name, qty }));
      })();

  // Render Skeleton Loader
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse p-1 select-none">
        <div className="h-20 bg-slate-250 dark:bg-slate-800 rounded-2xl w-full"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="h-24 bg-slate-205 dark:bg-slate-800 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-slate-205 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-72 bg-slate-205 dark:bg-slate-800 rounded-2xl"></div>
        </div>
        <div className="h-32 bg-slate-205 dark:bg-slate-800 rounded-2xl w-full"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-60 bg-slate-205 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-60 bg-slate-205 dark:bg-slate-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Header Welcome Bar with Last Updated */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
            <span>{language === 'ta' ? 'செல்வ ஸ்டோர்' : 'Selvam Store'}</span>
            <span className="px-2 py-0.5 rounded bg-brand-600 text-[10px] font-bold font-mono tracking-widest text-white uppercase">
              TAMIL NADU
            </span>
            {isDemo && (
              <span className="px-2 py-0.5 rounded bg-amber-500 text-[9px] font-bold text-slate-955 uppercase animate-pulse">
                Demo Mode
              </span>
            )}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 leading-relaxed">
            {language === 'ta' 
              ? 'வரவேற்கிறோம்! உங்கள் மளிகை கடையின் தினசரி வரவு-செலவு கணக்குகளை இங்கு சுலபமாக நிர்வகிக்கலாம்.' 
              : 'Welcome back! Supercharge your grocery store register, credit Khata, and daily operations.'}
          </p>
        </div>
        <div className="flex items-center gap-3 border-t md:border-t-0 pt-3 md:pt-0 w-full md:w-auto md:border-l md:pl-5 border-slate-200 dark:border-slate-800">
          <Clock className="w-5 h-5 text-brand-600 shrink-0" />
          <div>
            <p className="text-[9.5px] uppercase tracking-wider font-extrabold text-slate-400">Last Updated</p>
            <p className="text-xs font-black text-slate-800 dark:text-slate-205">Today</p>
            <p className="text-xs font-extrabold text-brand-600">11:45 AM</p>
          </div>
        </div>
      </div>

      {/* 2. KPI Cards Grid (9 items) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {/* KPI 1: Sales */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-600 flex items-center justify-center shrink-0">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Today's Sales</span>
            <p className="text-xl font-black font-mono text-slate-900 dark:text-white mt-0.5">₹{displaySalesTotal.toLocaleString()}</p>
          </div>
        </div>

        {/* KPI 2: Purchase */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 flex items-center justify-center shrink-0">
            <Plus className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Today's Purchase</span>
            <p className="text-xl font-black font-mono text-slate-900 dark:text-white mt-0.5">₹{displayPurchaseTotal.toLocaleString()}</p>
          </div>
        </div>

        {/* KPI 3: Expenses */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 flex items-center justify-center shrink-0">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Today's Expenses</span>
            <p className="text-xl font-black font-mono text-slate-900 dark:text-white mt-0.5">₹{displayExpensesTotal.toLocaleString()}</p>
          </div>
        </div>

        {/* KPI 4: Cash Collection */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/20 text-teal-600 flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Cash Collection</span>
            <p className="text-xl font-black font-mono text-teal-600 dark:text-teal-450 mt-0.5">₹{displayCashCollection.toLocaleString()}</p>
          </div>
        </div>

        {/* KPI 5: Online Collection */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/20 text-sky-600 flex items-center justify-center shrink-0">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Online Collection</span>
            <p className="text-xl font-black font-mono text-sky-600 mt-0.5">₹{displayOnlineCollection.toLocaleString()}</p>
          </div>
        </div>

        {/* KPI 6: Customer Pending */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-955/20 text-amber-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Customer Pending</span>
            <p className="text-xl font-black font-mono text-amber-600 mt-0.5">₹{displayCustomerPending.toLocaleString()}</p>
          </div>
        </div>

        {/* KPI 7: Vendor Due */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Vendor Due</span>
            <p className="text-xl font-black font-mono text-indigo-600 mt-0.5">₹{displayVendorDue.toLocaleString()}</p>
          </div>
        </div>

        {/* KPI 8: Today's Profit */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-fuchsia-50 dark:bg-fuchsia-950/20 text-fuchsia-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Today's Profit</span>
            <p className="text-xl font-black font-mono text-fuchsia-605 mt-0.5">₹{displayProfit.toLocaleString()}</p>
          </div>
        </div>

        {/* KPI 9: Low Stock */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/20 text-orange-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Low Stock Items</span>
            <p className="text-xl font-black font-mono text-orange-600 mt-0.5">{displayLowStock}</p>
          </div>
        </div>
      </div>

      {/* 3. Charts Block (Weekly Sales & Monthly Profit) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart A: Weekly Sales (Area Chart) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-xs font-black uppercase text-slate-450 tracking-wider">Weekly Sales</h3>
            <p className="text-lg font-black text-slate-900 dark:text-white">Active Store Revenue Curve</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklySalesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value) => [`₹${value}`, 'Sales']} contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                <Area type="monotone" dataKey="sales" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#salesGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart B: Monthly Profit (Line Chart) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-xs font-black uppercase text-slate-450 tracking-wider">Monthly Profit</h3>
            <p className="text-lg font-black text-slate-900 dark:text-white">Daybook Net Return Progression</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyProfitData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value) => [`₹${value}`, 'Net Profit']} contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                <Line type="monotone" dataKey="profit" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. Secondary Charts Block (Cash vs Online & Top Products) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart C: Cash vs Online Collection */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-xs font-black uppercase text-slate-450 tracking-wider">Cash vs Online Collection</h3>
            <p className="text-lg font-black text-slate-900 dark:text-white">Preferred Payment Distributions</p>
          </div>
          <div className="h-64 flex flex-col sm:flex-row items-center justify-between">
            <div className="w-full sm:w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={collectionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#0d9488" />
                    <Cell fill="#0284c7" />
                  </Pie>
                  <Tooltip formatter={(value) => [`₹${value}`, 'Volume']} contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full sm:w-1/2 flex flex-col gap-3 font-semibold text-xs pr-4">
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-teal-600"></div>
                  <span className="text-slate-700 dark:text-slate-300">Physical Cash</span>
                </div>
                <span className="font-mono font-black text-teal-650 dark:text-teal-400">₹{displayCashCollection.toLocaleString()} ({((displayCashCollection / (displayCashCollection + displayOnlineCollection)) * 100).toFixed(0)}%)</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-sky-600"></div>
                  <span className="text-slate-700 dark:text-slate-300">UPI / Cards</span>
                </div>
                <span className="font-mono font-black text-sky-600">₹{displayOnlineCollection.toLocaleString()} ({((displayOnlineCollection / (displayCashCollection + displayOnlineCollection)) * 100).toFixed(0)}%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Chart D: Top Selling Products */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-xs font-black uppercase text-slate-455 tracking-wider">Top Selling Products</h3>
            <p className="text-lg font-black text-slate-900 dark:text-white">Top 5 Items by Quantity Sold</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProductsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value) => [value, 'Units Sold']} contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                <Bar dataKey="qty" fill="#6366f1" radius={[8, 8, 0, 0]}>
                  {topProductsData.map((entry, index) => {
                    const colors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];
                    return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 5. Quick Action Grid (6 Items) */}
      <div className="space-y-3">
        <h3 className="text-xs font-black uppercase text-slate-450 tracking-wider">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Action 1: New Sale */}
          <button onClick={() => navigate('/pos')} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col items-center justify-center text-center gap-2 hover:border-brand-500 transition-colors shadow-sm">
            <ShoppingCart className="w-6 h-6 text-blue-600 hover:scale-110 transition-transform" />
            <span className="font-extrabold text-[11px] text-slate-850 dark:text-white">➕ New Sale</span>
          </button>
          {/* Action 2: New Purchase */}
          <button onClick={() => navigate('/purchases')} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col items-center justify-center text-center gap-2 hover:border-brand-500 transition-colors shadow-sm">
            <Plus className="w-6 h-6 text-emerald-600 hover:scale-110 transition-transform" />
            <span className="font-extrabold text-[11px] text-slate-850 dark:text-white">🛒 New Purchase</span>
          </button>
          {/* Action 3: Add Customer */}
          <button onClick={() => navigate('/customers')} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col items-center justify-center text-center gap-2 hover:border-brand-500 transition-colors shadow-sm">
            <UserPlus className="w-6 h-6 text-amber-600 hover:scale-110 transition-transform" />
            <span className="font-extrabold text-[11px] text-slate-855 dark:text-white">👤 Add Customer</span>
          </button>
          {/* Action 4: Add Vendor */}
          <button onClick={() => navigate('/vendors')} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col items-center justify-center text-center gap-2 hover:border-brand-500 transition-colors shadow-sm">
            <Building2 className="w-6 h-6 text-indigo-600 hover:scale-110 transition-transform" />
            <span className="font-extrabold text-[11px] text-slate-855 dark:text-white">🏢 Add Vendor</span>
          </button>
          {/* Action 5: Receive Payment */}
          <button onClick={() => setActiveModal('receive')} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col items-center justify-center text-center gap-2 hover:border-brand-500 transition-colors shadow-sm">
            <DollarSign className="w-6 h-6 text-rose-600 hover:scale-110 transition-transform" />
            <span className="font-extrabold text-[11px] text-slate-855 dark:text-white">💰 Receive Payment</span>
          </button>
          {/* Action 6: Add Expense */}
          <button onClick={() => setActiveModal('expense')} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col items-center justify-center text-center gap-2 hover:border-brand-500 transition-colors shadow-sm">
            <TrendingDown className="w-6 h-6 text-purple-600 hover:scale-110 transition-transform" />
            <span className="font-extrabold text-[11px] text-slate-855 dark:text-white">💸 Add Expense</span>
          </button>
        </div>
      </div>

      {/* 6. Recent Transactions & Tasks Stack */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-855 pb-3">
            <Clock className="w-5 h-5 text-slate-400" />
            <h3 className="text-xs font-black uppercase text-slate-450 tracking-wider">
              {language === 'ta' ? 'சமீபத்திய பரிவர்த்தனைகள்' : 'Recent Transactions'}
            </h3>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentTransactions.map(tx => (
              <div key={tx.id} className="py-3.5 flex items-center justify-between first:pt-0 last:pb-0 font-semibold">
                <div className="flex items-center gap-3">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${tx.color}`}>
                    {tx.type[0]}
                  </span>
                  <div>
                    <p className="font-black text-slate-805 dark:text-white text-xs">
                      {tx.details}
                    </p>
                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                      {tx.label} • {tx.time}
                    </p>
                  </div>
                </div>
                <span className="font-mono font-black text-slate-800 dark:text-white text-xs">
                  ₹{tx.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Tasks Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-855 pb-3 justify-between">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-brand-650" />
              <h3 className="text-xs font-black uppercase text-slate-450 tracking-wider">
                {language === 'ta' ? 'நாளை செய்ய வேண்டியவை' : "Today's Tasks"}
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 text-[10px] font-extrabold uppercase">
              {displayTasks.filter(t => !t.completed).length} pending
            </span>
          </div>

          {/* New Task Entry */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              if (!taskInput.trim()) return;
              addTask(taskInput);
              setTaskInput('');
            }} 
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder={language === 'ta' ? 'நாளை செய்ய வேண்டிய புதிய வேலை...' : 'Add new task for today...'}
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
            <button
              type="submit"
              className="px-4 py-2 font-black bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs flex items-center gap-1 shrink-0"
            >
              <PlusCircle className="w-4 h-4" /> {language === 'ta' ? 'சேர்' : 'Add'}
            </button>
          </form>

          {/* List of Tasks */}
          <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
            {displayTasks.map(t => (
              <div key={t._id} className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <button 
                  onClick={() => handleToggleTask(t._id)}
                  className="flex items-center gap-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 flex-1"
                >
                  {t.completed ? (
                    <CheckSquare className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                  ) : (
                    <Square className="w-4.5 h-4.5 text-slate-400 shrink-0" />
                  )}
                  <span className={`${t.completed ? 'line-through text-slate-450' : 'text-slate-800 dark:text-slate-200'}`}>
                    {t.text}
                  </span>
                </button>
                <button 
                  onClick={() => handleDeleteTask(t._id)}
                  className="text-xs text-rose-500 hover:text-rose-700 font-extrabold px-1"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* QUICK COLLECTION MODALS */}
      {activeModal === 'receive' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3 border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-600" />
                {language === 'ta' ? 'வாடிக்கையாளர் கடன் வசூல்' : 'Receive Customer Payment'}
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleReceiveSubmit} className="space-y-3.5 text-xs font-semibold">
              <div className="space-y-1">
                <label className="block text-slate-500">Select Customer:</label>
                <select
                  required
                  value={receiveForm.customerId}
                  onChange={e => setReceiveForm(prev => ({ ...prev, customerId: e.target.value }))}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  <option value="">--Select Customer--</option>
                  {customers.map(c => (
                    <option key={c._id} value={c._id}>{c.name} - Bal: ₹{c.pendingAmount}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500">Amount Received (₹):</label>
                <input
                  required
                  type="number"
                  placeholder="e.g. 500"
                  value={receiveForm.amount}
                  onChange={e => setReceiveForm(prev => ({ ...prev, amount: e.target.value }))}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500">Payment Mode:</label>
                <select
                  value={receiveForm.mode}
                  onChange={e => setReceiveForm(prev => ({ ...prev, mode: e.target.value }))}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  <option value="Cash">Cash (ரொக்கம்)</option>
                  <option value="UPI">UPI (GPay/PhonePe)</option>
                  <option value="Card">Card</option>
                </select>
              </div>

              {receiveForm.mode !== 'Cash' && (
                <div className="space-y-1">
                  <label className="block text-slate-500">Reference / Trans ID:</label>
                  <input
                    type="text"
                    value={receiveForm.ref}
                    onChange={e => setReceiveForm(prev => ({ ...prev, ref: e.target.value }))}
                    className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 font-mono"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 bg-slate-100 text-slate-700 dark:bg-slate-850 dark:text-slate-350 rounded-xl">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700">Confirm</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === 'pay' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3 border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-600" />
                Pay Supplier/Vendor
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handlePaySubmit} className="space-y-3.5 text-xs font-semibold">
              <div className="space-y-1">
                <label className="block text-slate-500">Select Supplier:</label>
                <select
                  required
                  value={payForm.vendorId}
                  onChange={e => setPayForm(prev => ({ ...prev, vendorId: e.target.value }))}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  <option value="">--Select Supplier--</option>
                  {vendors.map(v => (
                    <option key={v._id} value={v._id}>{v.name} - Owed: ₹{v.outstandingBalance}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500">Amount Paid (₹):</label>
                <input
                  required
                  type="number"
                  value={payForm.amount}
                  onChange={e => setPayForm(prev => ({ ...prev, amount: e.target.value }))}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500">Payment Mode:</label>
                <select
                  value={payForm.mode}
                  onChange={e => setPayForm(prev => ({ ...prev, mode: e.target.value }))}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  <option value="Cash">Cash (ரொக்கம்)</option>
                  <option value="UPI">UPI (GPay/PhonePe)</option>
                  <option value="Net Banking">Net Banking</option>
                </select>
              </div>

              {payForm.mode !== 'Cash' && (
                <div className="space-y-1">
                  <label className="block text-slate-500">Reference / Trans ID:</label>
                  <input
                    type="text"
                    value={payForm.ref}
                    onChange={e => setPayForm(prev => ({ ...prev, ref: e.target.value }))}
                    className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 font-mono"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 bg-slate-100 text-slate-750 dark:bg-slate-855 dark:text-slate-355 rounded-xl">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-755">Confirm</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === 'expense' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3 border-slate-100 dark:border-slate-800">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-rose-600" />
                Record Business Expense
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleExpenseSubmit} className="space-y-3.5 text-xs font-semibold">
              <div className="space-y-1">
                <label className="block text-slate-500">Expense Details (Title):</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Electricity, Tea, Transport..."
                  value={expenseForm.title}
                  onChange={e => setExpenseForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500">Expense Category:</label>
                <select
                  value={expenseForm.category}
                  onChange={e => setExpenseForm(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  <option value="Electricity Bill (மின்சாரம்)">Electricity Bill (மின்சாரம்)</option>
                  <option value="Transport & Freight (போக்குவரத்து)">Transport & Freight (போக்குவரத்து)</option>
                  <option value="Staff Salary (சம்பளம்)">Staff Salary (சம்பளம்)</option>
                  <option value="Shop Rent (கடை வாடகை)">Shop Rent (கடை வாடகை)</option>
                  <option value="Tea & Refreshments (தேநீர்/சிற்றுண்டி)">Tea & Refreshments (தேநீர்/சிற்றுண்டி)</option>
                  <option value="Maintenance & Repairs (பராமரிப்பு)">Maintenance & Repairs (பராமரிப்பு)</option>
                  <option value="Miscellaneous (இதர செலவுகள்)">Miscellaneous (இதர செலவுகள்)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500">Expense Amount (₹):</label>
                <input
                  required
                  type="number"
                  value={expenseForm.amount}
                  onChange={e => setExpenseForm(prev => ({ ...prev, amount: e.target.value }))}
                  className="w-full bg-slate-100 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500">Payment Mode:</label>
                <select
                  value={expenseForm.mode}
                  onChange={e => setExpenseForm(prev => ({ ...prev, mode: e.target.value }))}
                  className="w-full bg-slate-100 dark:bg-slate-850 border rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  <option value="Cash">Cash (ரொக்கம்)</option>
                  <option value="UPI">UPI (GPay/PhonePe)</option>
                  <option value="Net Banking">Net Banking</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setActiveModal(null)} className="px-4 py-2 bg-slate-100 text-slate-700 dark:bg-slate-850 dark:text-slate-350 rounded-xl">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-rose-600 text-white rounded-xl font-bold hover:bg-rose-750">Confirm</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
