// 100% Complete Bilingual Translation Dictionary (English & தமிழ்)

export const translations = {
  en: {
    // App & Store Header
    appTitle: "Selvam Store",
    appSubTitle: "Grocery & Provisions Store Register",
    tagline: "One Smart Platform to Manage Your Daily Store Activities",
    nightlyClosingTitle: "Daily Nightly Closing Summary",
    nightlyClosingSub: "Complete Business Status Before Closing Shop Tonight",
    
    // Navigation Menu
    navDashboard: "Dashboard",
    navPOS: "New Sale Entry",
    navInventory: "Products & Stock",
    navPurchases: "Purchases",
    navSales: "Sales Register",
    navCustomers: "Customer Khata (Dues)",
    navVendors: "Vendor Dues",
    navPayments: "Payments Register",
    navExpenses: "Expenses",
    navAccounting: "Daybook & Cash",
    navReports: "Reports",
    navAI: "Store Assistant AI",
    navSettings: "Settings",
    navAudit: "Audit Logs",
    logout: "Sign Out",

    // Nightly Dashboard 10 Core Cards
    todaySales: "How Much Did I Sell Today?",
    todayCollection: "How Much Money Received Today?",
    todayCash: "Received as Cash Today",
    todayUPI: "Received as UPI / Online Today",
    todayPurchase: "How Much Did I Purchase Today?",
    todayExpenses: "What Expenses Spent Today?",
    customerPending: "Customer Credit Dues (Khata)",
    vendorOutstanding: "How Much I Owe Vendors?",
    lowStockAlerts: "Products Running Low",
    netProfit: "How Much Profit Made Today?",

    // Card Explanations / Subtitles
    todaySalesSub: "Total Gross Counter Sales Turnover",
    todayCollectionSub: "Combined Cash + UPI Money Collected",
    todayCashSub: "Physical Cash Till Register Inflow",
    todayUPISub: "Digital GPay / PhonePe / PayTM Inflow",
    todayPurchaseSub: "Total Stock Inward Bill Purchases",
    todayExpensesSub: "Shop Utility, Transport & Maintenance",
    customerPendingSub: "Total Customer Pending Credit (கடன் கணக்கு)",
    vendorOutstandingSub: "Total Supplier Dues Payable",
    lowStockAlertsSub: "Items below minimum stock limit",
    netProfitSub: "Gross Sales - Purchases - Expenses",

    // Status Badges
    statusPaid: "Paid",
    statusPartial: "Partial",
    statusPending: "Pending Dues",
    statusFailed: "Failed",
    
    // Actions & Buttons
    quickPOS: "New Sale Entry (F2)",
    quickPurchase: "+ Inward Purchase",
    quickExpense: "+ Log Expense",
    quickKhata: "Khata Dues (F4)",
    nightlySummaryBtn: "Nightly Closing Summary",
    exportExcel: "Export Excel (.xlsx)",
    exportPDF: "Export PDF",
    save: "Save Entry",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    add: "Add New",
    actions: "Actions",
    search: "Search by Name, Code or Phone...",
    filter: "Filter",
    date: "Date",
    amount: "Amount",
    total: "Total",
    currency: "₹",
    close: "Close",
    
    // Table Headers
    thItemName: "Item Name",
    thCategory: "Category",
    thSKU: "SKU / Code",
    thPurchaseRate: "Purchase Cost",
    thSaleRate: "Sale Price",
    thStockQty: "Current Stock",
    thExpiryDate: "Expiry Date",
    thCustomerName: "Customer Name",
    thPhone: "Phone",
    thAddress: "Address",
    thPendingAmount: "Khata Due (₹)",
    thVendorName: "Vendor Name",
    thGSTIN: "GSTIN",
    thBillNo: "Bill #",
    thPaymentMode: "Payment Mode",
    thGrandTotal: "Grand Total (₹)",
    thPaidAmount: "Paid (₹)",
    thBalanceAmount: "Balance Due (₹)",
    thExpenseTitle: "Expense Particulars",
    thRemarks: "Remarks",

    // Expense Categories
    catElectricity: "Electricity Bill (மின்சாரம்)",
    catTransport: "Transport & Freight (போக்குவரத்து)",
    catSalary: "Staff Salary (சம்பளம்)",
    catRent: "Shop Rent (கடை வாடகை)",
    catTea: "Tea & Refreshments (தேநீர்/சிற்றுண்டி)",
    catMaintenance: "Maintenance & Repairs (பராமரிப்பு)",
    catMisc: "Miscellaneous (இதர செலவுகள்)",

    // Customer Khata & WhatsApp
    whatsappNotice: "Send WhatsApp Payment Reminder",
    khataStatement: "Khata Credit Ledger Statement",
    loyaltyPoints: "Loyalty Points",

    // Daybook & Denominations Audit
    cashBookTitle: "Cash Register Inflows vs Outflows",
    bankBookTitle: "UPI & Digital Bank Register",
    denominationAudit: "Daily Cash Counter Denomination Audit",
    physicalCashCount: "Physical Cash Counted",
    systemCashRegister: "System Cash Register",
    varianceCheck: "Variance Result",
    exactMatch: "Exact Match (₹0)",

    // Roles
    roleOwner: "Store Owner",
    roleManager: "Manager",
    roleStaff: "Staff Counter",

    // Toast & Confirmations
    saleSuccessMsg: "Sale Invoice Recorded Successfully!",
    purchaseSuccessMsg: "Purchase Inward Recorded Successfully!",
    expenseSuccessMsg: "Expense Logged Successfully!",
    customerSuccessMsg: "Customer Account Created Successfully!",
    vendorSuccessMsg: "Supplier Account Created Successfully!",
    stockAdjustSuccessMsg: "Stock Qty Adjusted Successfully!"
  },
  ta: {
    // App & Store Header
    appTitle: "செல்வ ஸ்டோர்",
    appSubTitle: "மளிகை மற்றும் பலசரக்கு கடை பதிவேடு",
    tagline: "உங்கள் தினசரி கடை நடவடிக்கைகளை நிர்வகிக்கும் ஒரே தளம்",
    nightlyClosingTitle: "இன்றைய கடை நிறைவு அறிக்கை",
    nightlyClosingSub: "இன்று இரவு கடையை மூடுவதற்கு முன் முழுமையான வணிக நிலை",

    // Navigation Menu
    navDashboard: "முகப்பு",
    navPOS: "புதிய விற்பனை பதிவு",
    navInventory: "பொருட்கள் & இருப்பு",
    navPurchases: "கொள்முதல்",
    navSales: "விற்பனை பதிவேடு",
    navCustomers: "வாடிக்கையாளர் கடன் (கணக்கு)",
    navVendors: "சப்ளையர் பாக்கி",
    navPayments: "பணப்பரிவர்த்தனைகள்",
    navExpenses: "செலவுகள்",
    navAccounting: "தினசரி பதிவேடு & ரொக்கம்",
    navReports: "அறிக்கைகள்",
    navAI: "கடை உதவி AI",
    navSettings: "அமைப்புகள்",
    navAudit: "செயல்பாட்டு பதிவுகள்",
    logout: "வெளியேறு",

    // Nightly Dashboard 10 Core Cards
    todaySales: "இன்று நான் எவ்வளவு விற்பனை செய்தேன்?",
    todayCollection: "இன்று எவ்வளவு பணம் வசூலானது?",
    todayCash: "இன்று ரொக்கமாக வந்தது எவ்வளவு?",
    todayUPI: "இன்று UPI / ஆன்லைனில் வந்தது எவ்வளவு?",
    todayPurchase: "இன்று எவ்வளவு கொள்முதல் செய்தேன்?",
    todayExpenses: "இன்று என்னென்ன செலவுகள் செய்தேன்?",
    customerPending: "வாடிக்கையாளர் கடன் பாக்கி (கணக்கு)",
    vendorOutstanding: "சப்ளையர்களுக்கு நான் தர வேண்டியது எவ்வளவு?",
    lowStockAlerts: "குறைந்து வரும் பொருட்கள்",
    netProfit: "இன்று எனக்கு எவ்வளவு லாபம் கிடைத்தது?",

    // Card Explanations / Subtitles
    todaySalesSub: "இன்றைய மொத்த விற்பனை தொகை",
    todayCollectionSub: "ரொக்கம் + UPI சேர்ந்த மொத்த வசூல்",
    todayCashSub: "கடை பெட்டியில் சேர்ந்த ரொக்கம்",
    todayUPISub: "GPay / PhonePe / PayTM ஆன்லைன் வரவு",
    todayPurchaseSub: "இன்றைய சரக்கு கொள்முதல் தொகை",
    todayExpensesSub: "மின்சாரம், வண்டி வாடகை மற்றும் செலவுகள்",
    todayExpensesSub: "மின்சாரம், வண்டி வாடகை மற்றும் செலவுகள்",
    customerPendingSub: "வாடிக்கையாளர்கள் தர வேண்டிய கடன் (கடை கணக்கு)",
    vendorOutstandingSub: "சப்ளையர்களுக்கு கொடுக்க வேண்டிய பாக்கி",
    lowStockAlertsSub: "குறைந்த இருப்பில் உள்ள பொருட்கள்",
    netProfitSub: "விற்பனை - கொள்முதல் - செலவுகள் = லாபம்",

    // Status Badges
    statusPaid: "செலுத்தப்பட்டது",
    statusPartial: "பகுதி பணம்",
    statusPending: "நிலுவை பாக்கி",
    statusFailed: "தோல்வி",

    // Actions & Buttons
    quickPOS: "புதிய விற்பனை (F2)",
    quickPurchase: "+ சரக்கு கொள்முதல்",
    quickExpense: "+ செலவு பதிவு",
    quickKhata: "கடன் கணக்கு (F4)",
    nightlySummaryBtn: "இன்றைய கடை நிறைவு அறிக்கை",
    exportExcel: "எக்செல் பதிவிறக்கம் (.xlsx)",
    exportPDF: "PDF பதிவிறக்கம்",
    save: "சேமி",
    cancel: "ரத்து செய்",
    delete: "நீக்கு",
    edit: "திருத்து",
    add: "புதியது சேர்",
    actions: "செயல்கள்",
    search: "பெயர், குறியீடு அல்லது போன் மூலம் தேடுக...",
    filter: "வடிகட்டி",
    date: "தேதி",
    amount: "தொகை",
    total: "மொத்தம்",
    currency: "₹",
    close: "மூடு",

    // Table Headers
    thItemName: "பொருள் பெயர்",
    thCategory: "பிரிவு",
    thSKU: "குறியீடு / பார்ஃகோடு",
    thPurchaseRate: "கொள்முதல் விலை",
    thSaleRate: "விற்பனை விலை",
    thStockQty: "தற்போதைய இருப்பு",
    thExpiryDate: "காலாவதி தேதி",
    thCustomerName: "வாடிக்கையாளர் பெயர்",
    thPhone: "தொலைபேசி எண்",
    thAddress: "முகவரி",
    thPendingAmount: "கடன் பாக்கி (₹)",
    thVendorName: "சப்ளையர் பெயர்",
    thGSTIN: "ஜிஎஸ்டி எண்",
    thBillNo: "பில் எண் #",
    thPaymentMode: "பணம் செலுத்தும் முறை",
    thGrandTotal: "மொத்த தொகை (₹)",
    thPaidAmount: "செலுத்தியது (₹)",
    thBalanceAmount: "நிலுவை பாக்கி (₹)",
    thExpenseTitle: "செலவு விபரம்",
    thRemarks: "குறிப்புகள்",

    // Expense Categories
    catElectricity: "மின்சாரக் கட்டணம்",
    catTransport: "சரக்கு போக்குவரத்து / வண்டி வாடகை",
    catSalary: "பணியாளர் சம்பளம்",
    catRent: "கடை வாடகை",
    catTea: "தேநீர் / சிற்றுண்டி செலவு",
    catMaintenance: "பராமரிப்பு செலவு",
    catMisc: "இதர செலவுகள்",

    // Customer Khata & WhatsApp
    whatsappNotice: "வாட்ஸ்அப் நிலுவை நினைவூட்டல் அனுப்பு",
    khataStatement: "கடன் கணக்கு பதிவேடு அறிக்கை",
    loyaltyPoints: "ரிவார்டு புள்ளிகள்",

    // Daybook & Denominations Audit
    cashBookTitle: "ரொக்க வரவு செலவு பதிவேடு",
    bankBookTitle: "UPI & வங்கி வரவு பதிவேடு",
    denominationAudit: "தினசரி ரொக்கப் பெட்டி ரூபாய் நோட்டு எண்ணிக்கை",
    physicalCashCount: "எண்ணப்பட்ட ரொக்கத் தொகை",
    systemCashRegister: "கணினி கணக்கு ரொக்கம்",
    varianceCheck: "வித்தியாசம் / சரிபார்ப்பு",
    exactMatch: "சரியாக உள்ளது (₹0)",

    // Roles
    roleOwner: "கடை உரிமையாளர் (செல்வம்)",
    roleManager: "மேலாளர்",
    roleStaff: "பில்லிங் பணியாளர்",

    // Toast & Confirmations
    saleSuccessMsg: "விற்பனை வெற்றிகரமாக பதிவானது!",
    purchaseSuccessMsg: "கொள்முதல் சரக்கு வரவு வெற்றிகரமாக பதிவானது!",
    expenseSuccessMsg: "செலவு விபரம் பதிவானது!",
    customerSuccessMsg: "வாடிக்கையாளர் கணக்கு உருவாக்கப்பட்டது!",
    vendorSuccessMsg: "சப்ளையர் கணக்கு உருவாக்கப்பட்டது!",
    stockAdjustSuccessMsg: "பொருள் இருப்பு எண்ணிக்கை சரிசெய்யப்பட்டது!"
  }
};
