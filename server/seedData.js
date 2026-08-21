export const initialProducts = [
  {
    name: "Ponni Boiled Rice 26kg Bag",
    category: "Rice & Grains (அரிசி வகைகள்)",
    sku: "RIC-PON-01",
    currentStock: 25,
    purchasePrice: 1350,
    sellingPrice: 1520,
    mrp: 1650,
    minimumStock: 5,
    supplier: "Madurai Wholesale Rice Mill",
    unit: "Bag"
  },
  {
    name: "Idhayam Gingelly Oil 1L Bottle",
    category: "Edible Oils (சமையல் எண்ணெய்)",
    sku: "OIL-GING-01",
    currentStock: 45,
    purchasePrice: 310,
    sellingPrice: 355,
    mrp: 380,
    minimumStock: 10,
    supplier: "Kaleesuwari Refinery Pvt Ltd",
    unit: "Pcs"
  },
  {
    name: "Aachi Chilli Powder 100g",
    category: "Spices & Masala (மசாலா தூள்)",
    sku: "SPI-CHI-01",
    currentStock: 120,
    purchasePrice: 28,
    sellingPrice: 36,
    mrp: 40,
    minimumStock: 15,
    supplier: "Sakthi Masala Sales Depot",
    unit: "Pcs"
  },
  {
    name: "Hamam Soap 150g",
    category: "Soaps & Detergents (சவர்க்காரம்)",
    sku: "SOP-HAM-01",
    currentStock: 80,
    purchasePrice: 34,
    sellingPrice: 42,
    mrp: 45,
    minimumStock: 20,
    supplier: "Hindustan Unilever Depot",
    unit: "Pcs"
  }
];

export const initialCustomers = [
  {
    id: "cust_1",
    name: "Suresh Kumar",
    phone: "9842111001",
    address: "12, Main Road, Samayanallur, Madurai",
    openingBalance: 0,
    pendingAmount: 1850,
    loyaltyPoints: 350,
    notes: "Regular cash buyer.",
    birthday: "1985-06-15"
  },
  {
    id: "cust_2",
    name: "Murugan Kirana Store",
    phone: "9842111002",
    address: "45, Bazaar Street, Thirumangalam",
    openingBalance: 5000,
    pendingAmount: 12400,
    loyaltyPoints: 1200,
    notes: "Weekly credit payer.",
    birthday: "1978-11-22"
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
    company: "Aachi",
    notes: "Rice bag supplier. 15 days credit period."
  },
  {
    id: "vend_2",
    name: "Kaleesuwari Refinery Pvt Ltd",
    phone: "9842044332",
    address: "Industrial Area, Virudhunagar",
    gstin: "33AAAFK4455B1Z8",
    openingBalance: 0,
    company: "Hindustan Unilever (HUL)",
    outstandingBalance: 9200,
    notes: "Gold Winner Oil distributor."
  }
];

export const initialSales = [
  {
    billNumber: "INV-2026-1001",
    date: "2026-07-20",
    time: "09:30 AM",
    customerId: "cust_1",
    customerName: "Suresh Kumar",
    customerPhone: "9842111001",
    items: [
      { productId: "prod_101", productName: "Ponni Boiled Rice 26kg Bag", qty: 1, price: 1520, total: 1520 }
    ],
    subtotal: 1520,
    gstAmount: 0,
    discount: 0,
    grandTotal: 1520,
    paidAmount: 1520,
    balanceAmount: 0,
    paymentMode: "UPI",
    status: "Paid"
  }
];

export const initialPurchases = [
  {
    invoiceNumber: "PUR-2026-001",
    date: "2026-07-15",
    vendorId: "vend_1",
    vendorName: "Madurai Wholesale Rice Mill",
    items: [
      { productId: "prod_101", productName: "Ponni Boiled Rice 26kg Bag", qty: 10, price: 1350, total: 13500 }
    ],
    subtotal: 13500,
    gstAmount: 0,
    discount: 0,
    grandTotal: 13500,
    paidAmount: 0,
    balanceAmount: 13500,
    status: "Pending"
  }
];

export const initialExpenses = [
  {
    date: "2026-07-20",
    category: "Electricity Bill (மின்சாரம்)",
    title: "July shop electricity",
    amount: 3450,
    paymentMode: "Net Banking",
    remarks: "Paid online."
  }
];

export const initialUploadedBills = [
  {
    id: "bill_1",
    type: "vendor",
    partyId: "vend_1",
    partyName: "Madurai Wholesale Rice Mill",
    image: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500",
    grandTotal: 13500,
    paidAmount: 0,
    balanceAmount: 13500,
    company: "Aachi",
    status: "Pending",
    uploadDate: "2026-07-20",
    invoiceNumber: "PUR-2026-001",
    invoiceDate: "2026-07-15",
    dueDate: "2026-08-10",
    phone: "9842055667",
    items: [
      { productName: "Ponni Boiled Rice 26kg Bag", qty: 10, price: 1350, total: 13500 }
    ]
  }
];
