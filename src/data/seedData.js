// Realistic Seed Dataset for Selvam Store (Grocery & Supermarket ERP)

export const initialStoreProfile = {
  name: "Selvam Store",
  tagline: "Quality Fresh Groceries, Wholesale & Retail Provisions",
  address: "No. 12, Main Bazaar Road, Near Town Bus Stand, Madurai, Tamil Nadu - 625001",
  phone: "+91 98421 54321",
  email: "contact@selvamstore.com",
  gstin: "33AAAFS1234F1Z5",
  currency: "₹",
  language: "en",
  receiptHeader: "SELVAM STORE",
  receiptFooter: "Thank you for shopping at Selvam Store! Visit again.",
  thermalWidth: "80mm",
  enableLoyalty: true,
  loyaltyRate: 1, // 1 point per 100 spent
};

export const initialUsers = [
  {
    id: "usr_1",
    name: "Selvam (Owner)",
    email: "owner@storeledger.com",
    role: "Owner",
    phone: "+91 98421 54321",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
  },
  {
    id: "usr_2",
    name: "Muthu (Manager)",
    email: "manager@storeledger.com",
    role: "Manager",
    phone: "+91 98421 00002",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150"
  },
  {
    id: "usr_3",
    name: "Karthik (Staff)",
    email: "staff@storeledger.com",
    role: "Staff",
    phone: "+91 98421 00003",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
  }
];

export const initialCategories = [
  "Rice & Grains",
  "Oil & Ghee",
  "Pulses & Dals",
  "Dairy & Bakery",
  "Spices & Masalas",
  "Beverages & Snacks",
  "Personal Care",
  "Cleaning & Household"
];

export const initialProducts = [
  {
    id: "prod_101",
    name: "Ponni Boiled Rice 26kg Bag",
    category: "Rice & Grains",
    sku: "RICE-PONNI-26KG",
    purchasePrice: 1350,
    sellingPrice: 1520,
    mrp: 1600,
    currentStock: 35,
    minimumStock: 10,
    expiryDate: "2027-06-30",
    supplier: "Madurai Wholesale Rice Mill",
    unit: "Bag"
  },
  {
    id: "prod_102",
    name: "Idhayam Gingelly Oil 1L Bottle",
    category: "Oil & Ghee",
    sku: "OIL-IDHAYAM-1L",
    purchasePrice: 310,
    sellingPrice: 355,
    mrp: 375,
    currentStock: 42,
    minimumStock: 15,
    expiryDate: "2027-03-15",
    supplier: "V.V.V & Sons Edible Oils",
    unit: "Bottle"
  },
  {
    id: "prod_103",
    name: "Gold Winner Sunflower Oil 1L Pouch",
    category: "Oil & Ghee",
    sku: "OIL-GOLDWINNER-1L",
    purchasePrice: 128,
    sellingPrice: 145,
    mrp: 155,
    currentStock: 65,
    minimumStock: 20,
    expiryDate: "2027-01-20",
    supplier: "Kaleesuwari Refinery",
    unit: "Pouch"
  },
  {
    id: "prod_104",
    name: "Aavin Premium Milk 500ml",
    category: "Dairy & Bakery",
    sku: "MILK-AAVIN-500ML",
    purchasePrice: 22,
    sellingPrice: 25,
    mrp: 25,
    currentStock: 80,
    minimumStock: 30,
    expiryDate: "2026-07-24",
    supplier: "Aavin Milk Union Madurai",
    unit: "Pkt"
  },
  {
    id: "prod_105",
    name: "Tata Salt Vacuum Evaporated 1kg",
    category: "Spices & Masalas",
    sku: "SALT-TATA-1KG",
    purchasePrice: 21,
    sellingPrice: 28,
    mrp: 28,
    currentStock: 90,
    minimumStock: 25,
    expiryDate: "2028-06-30",
    supplier: "Tata Consumer Depot",
    unit: "Pkt"
  },
  {
    id: "prod_106",
    name: "Sakthi Chilli Powder 200g",
    category: "Spices & Masalas",
    sku: "MASALA-CHILLI-200G",
    purchasePrice: 48,
    sellingPrice: 58,
    mrp: 60,
    currentStock: 8,
    minimumStock: 15,
    expiryDate: "2027-08-10",
    supplier: "Sakthi Masala Sales Depot",
    unit: "Pkt"
  },
  {
    id: "prod_107",
    name: "Aashirvaad Shudh Atta 5kg",
    category: "Rice & Grains",
    sku: "ATTA-AASHIRVAAD-5KG",
    purchasePrice: 225,
    sellingPrice: 265,
    mrp: 285,
    currentStock: 24,
    minimumStock: 10,
    expiryDate: "2026-12-15",
    supplier: "ITC Wholesale India",
    unit: "Bag"
  },
  {
    id: "prod_108",
    name: "Hamam Bathing Soap 150g",
    category: "Personal Care",
    sku: "SOAP-HAMAM-150G",
    purchasePrice: 38,
    sellingPrice: 48,
    mrp: 50,
    currentStock: 5,
    minimumStock: 20,
    expiryDate: "2028-04-30",
    supplier: "Hindustan Unilever Depot",
    unit: "Bar"
  },
  {
    id: "prod_109",
    name: "Surf Excel Easy Wash 1kg",
    category: "Cleaning & Household",
    sku: "DETERGENT-SURF-1KG",
    purchasePrice: 112,
    sellingPrice: 138,
    mrp: 145,
    currentStock: 32,
    minimumStock: 12,
    expiryDate: "2028-11-30",
    supplier: "Hindustan Unilever Depot",
    unit: "Pkt"
  },
  {
    id: "prod_110",
    name: "3 Roses Dust Tea 250g",
    category: "Beverages & Snacks",
    sku: "TEA-3ROSES-250G",
    purchasePrice: 120,
    sellingPrice: 142,
    mrp: 150,
    currentStock: 6,
    minimumStock: 15,
    expiryDate: "2027-09-20",
    supplier: "Brooke Bond Distributors",
    unit: "Pkt"
  }
];

export const initialCustomers = [
  {
    id: "cust_1",
    name: "Suresh Kumar",
    phone: "9842111001",
    address: "24, West Tower Street, Madurai",
    openingBalance: 0,
    pendingAmount: 1850,
    loyaltyPoints: 420,
    notes: "Weekly credit customer, clears bill every Monday.",
    birthday: "1988-08-15"
  },
  {
    id: "cust_2",
    name: "Murugan Kirana & Tea Stall",
    phone: "9842111002",
    address: "Bazaar Cross Road, Madurai",
    openingBalance: 500,
    pendingAmount: 4200,
    loyaltyPoints: 850,
    notes: "Wholesale milk & tea powder buyer.",
    birthday: "1982-11-05"
  },
  {
    id: "cust_3",
    name: "Lakshmi Ammal",
    phone: "9842111003",
    address: "5, East Masi Street, Madurai",
    openingBalance: 0,
    pendingAmount: 0,
    loyaltyPoints: 180,
    notes: "Regular cash buyer.",
    birthday: "1975-04-12"
  },
  {
    id: "cust_4",
    name: "Pandian Catering Services",
    phone: "9842111004",
    address: "88, North Veli Street, Madurai",
    openingBalance: 1200,
    pendingAmount: 6800,
    loyaltyPoints: 1250,
    notes: "Bulk rice & edible oil purchaser.",
    birthday: "1979-09-28"
  }
];

export const initialVendors = [
  {
    id: "vend_1",
    name: "Madurai Wholesale Rice Mill",
    phone: "9842055667",
    address: "Mill Gate, Samayanallur, Madurai",
    gstin: "33AAAFM8899A1Z4",
    openingBalance: 0,
    outstandingBalance: 18500,
    notes: "Rice bag supplier. 15 days credit period."
  },
  {
    id: "vend_2",
    name: "Kaleesuwari Refinery Pvt Ltd",
    phone: "9842044332",
    address: "Industrial Area, Virudhunagar",
    gstin: "33AAAFK4455B1Z8",
    openingBalance: 0,
    outstandingBalance: 9200,
    notes: "Gold Winner Oil distributor."
  },
  {
    id: "vend_3",
    name: "Sakthi Masala Sales Depot",
    phone: "9842011223",
    address: "Bazaar Wholesale Market, Erode",
    gstin: "33AAAFS2233C1Z1",
    openingBalance: 0,
    outstandingBalance: 0,
    notes: "Spices & masala packets supplier."
  },
  {
    id: "vend_4",
    name: "Hindustan Unilever Depot",
    phone: "9842099887",
    address: "Godown Street, Thirumangalam",
    gstin: "33AAAFH9988D1Z9",
    openingBalance: 0,
    outstandingBalance: 14300,
    notes: "Soaps, Detergents & Tea packets."
  }
];

export const initialSales = [
  {
    id: "inv_1001",
    billNumber: "INV-2026-1001",
    date: "2026-07-20",
    time: "09:30 AM",
    customerId: "cust_1",
    customerName: "Suresh Kumar",
    customerPhone: "9842111001",
    items: [
      { productId: "prod_101", productName: "Ponni Boiled Rice 26kg Bag", qty: 1, price: 1520, total: 1520 },
      { productId: "prod_102", productName: "Idhayam Gingelly Oil 1L Bottle", qty: 2, price: 355, total: 710 }
    ],
    subtotal: 2230,
    gstAmount: 111.5,
    discount: 41.5,
    grandTotal: 2300,
    paidAmount: 2300,
    balanceAmount: 0,
    paymentMode: "UPI",
    paymentDetails: { mode: "UPI", ref: "UPI9842111001" },
    status: "Paid",
    servedBy: "Selvam (Owner)"
  },
  {
    id: "inv_1002",
    billNumber: "INV-2026-1002",
    date: "2026-07-20",
    time: "11:15 AM",
    customerId: "cust_2",
    customerName: "Murugan Kirana & Tea Stall",
    customerPhone: "9842111002",
    items: [
      { productId: "prod_104", productName: "Aavin Premium Milk 500ml", qty: 20, price: 25, total: 500 },
      { productId: "prod_110", productName: "3 Roses Dust Tea 250g", qty: 10, price: 142, total: 1420 }
    ],
    subtotal: 1920,
    gstAmount: 96,
    discount: 16,
    grandTotal: 2000,
    paidAmount: 1000,
    balanceAmount: 1000,
    paymentMode: "Split",
    paymentDetails: { mode: "Split", cash: 1000, upi: 0, pending: 1000 },
    status: "Partial",
    servedBy: "Muthu (Manager)"
  }
];

export const initialPurchases = [
  {
    id: "pur_501",
    invoiceNumber: "RICE-INV-9901",
    date: "2026-07-18",
    vendorId: "vend_1",
    vendorName: "Madurai Wholesale Rice Mill",
    items: [
      { productId: "prod_101", productName: "Ponni Boiled Rice 26kg Bag", qty: 20, price: 1350, total: 27000 }
    ],
    subtotal: 27000,
    gstAmount: 1350,
    discount: 350,
    grandTotal: 28000,
    paidAmount: 15000,
    balanceAmount: 13000,
    status: "Partial",
    notes: "20 bags delivered in good condition."
  }
];

export const initialExpenses = [
  {
    id: "exp_1",
    date: "2026-07-20",
    category: "Electricity",
    title: "Store Commercial Electricity Bill",
    amount: 2850,
    paymentMode: "Net Banking",
    remarks: "TNEB Commercial Tariff July"
  },
  {
    id: "exp_2",
    date: "2026-07-19",
    category: "Transport",
    title: "Auto Freight Charge for Wholesale Market Stock",
    amount: 650,
    paymentMode: "Cash",
    remarks: "Rice mill & oil depot freight"
  }
];

export const initialAuditLogs = [
  {
    id: "log_1",
    timestamp: "2026-07-20 08:30:00",
    userName: "Selvam (Owner)",
    role: "Owner",
    action: "System Started",
    module: "Security",
    details: "LoggedIn to Selvam Store ERP"
  }
];

export const initialUploadedBills = [
  {
    id: "bill_v1",
    type: "vendor",
    partyId: "vend_1",
    partyName: "Madurai Wholesale Rice Mill",
    invoiceNumber: "RICE-INV-9901",
    invoiceDate: "2026-07-18",
    uploadDate: "2026-07-18",
    dueDate: "2026-08-02",
    grandTotal: 28000,
    paidAmount: 15000,
    balanceAmount: 13000,
    status: "Partial",
    image: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500",
    items: [
      { productName: "Ponni Boiled Rice 26kg Bag", qty: 20, price: 1350, total: 27000 }
    ],
    phone: "9842055667"
  },
  {
    id: "bill_v2",
    type: "vendor",
    partyId: "vend_1",
    partyName: "Madurai Wholesale Rice Mill",
    invoiceNumber: "RICE-INV-9850",
    invoiceDate: "2026-07-05",
    uploadDate: "2026-07-05",
    dueDate: "2026-07-20",
    grandTotal: 5500,
    paidAmount: 0,
    balanceAmount: 5500,
    status: "Pending",
    image: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=500",
    items: [
      { productName: "Ponni Boiled Rice 26kg Bag", qty: 4, price: 1375, total: 5500 }
    ],
    phone: "9842055667"
  },
  {
    id: "bill_v3",
    type: "vendor",
    partyId: "vend_2",
    partyName: "Kaleesuwari Refinery Pvt Ltd",
    invoiceNumber: "OIL-INV-2234",
    invoiceDate: "2026-07-15",
    uploadDate: "2026-07-15",
    dueDate: "2026-07-23",
    grandTotal: 9200,
    paidAmount: 0,
    balanceAmount: 9200,
    status: "Pending",
    image: "https://images.unsplash.com/photo-1450133064473-71024230f91b?w=500",
    items: [
      { productName: "Gold Winner Sunflower Oil 1L Pouch", qty: 64, price: 128, total: 8192 }
    ],
    phone: "9842044332"
  },
  {
    id: "bill_v4",
    type: "vendor",
    partyId: "vend_4",
    partyName: "Hindustan Unilever Depot",
    invoiceNumber: "SOAP-INV-1102",
    invoiceDate: "2026-06-10",
    uploadDate: "2026-06-10",
    dueDate: "2026-06-20",
    grandTotal: 14300,
    paidAmount: 0,
    balanceAmount: 14300,
    status: "Pending",
    image: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500",
    items: [
      { productName: "Hamam Bathing Soap 150g", qty: 200, price: 38, total: 7600 },
      { productName: "Surf Excel Easy Wash 1kg", qty: 50, price: 112, total: 5600 }
    ],
    phone: "9842099887"
  },
  {
    id: "bill_c1",
    type: "customer",
    partyId: "cust_1",
    partyName: "Suresh Kumar",
    billNumber: "INV-2026-1001",
    billDate: "2026-07-20",
    uploadDate: "2026-07-20",
    grandTotal: 2300,
    paidAmount: 2300,
    balanceAmount: 0,
    status: "Paid",
    image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=500",
    phone: "9842111001"
  },
  {
    id: "bill_c2",
    type: "customer",
    partyId: "cust_1",
    partyName: "Suresh Kumar",
    billNumber: "INV-2026-0995",
    billDate: "2026-07-12",
    uploadDate: "2026-07-12",
    collectionDate: "2026-07-25",
    grandTotal: 1850,
    paidAmount: 0,
    balanceAmount: 1850,
    status: "Pending",
    image: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=500",
    phone: "9842111001"
  },
  {
    id: "bill_c3",
    type: "customer",
    partyId: "cust_2",
    partyName: "Murugan Kirana & Tea Stall",
    billNumber: "INV-2026-1002",
    billDate: "2026-07-20",
    uploadDate: "2026-07-20",
    grandTotal: 2000,
    paidAmount: 1000,
    balanceAmount: 1000,
    status: "Partial",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=500",
    phone: "9842111002"
  },
  {
    id: "bill_c4",
    type: "customer",
    partyId: "cust_2",
    partyName: "Murugan Kirana & Tea Stall",
    billNumber: "INV-2026-0988",
    billDate: "2026-07-10",
    uploadDate: "2026-07-10",
    collectionDate: "2026-07-23",
    grandTotal: 3200,
    paidAmount: 0,
    balanceAmount: 3200,
    status: "Pending",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500",
    phone: "9842111002"
  },
  {
    id: "bill_c5",
    type: "customer",
    partyId: "cust_4",
    partyName: "Pandian Catering Services",
    billNumber: "INV-2026-0950",
    billDate: "2026-06-15",
    uploadDate: "2026-06-15",
    collectionDate: "2026-06-30",
    grandTotal: 6800,
    paidAmount: 0,
    balanceAmount: 6800,
    status: "Pending",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500",
    phone: "9842111004"
  }
];
