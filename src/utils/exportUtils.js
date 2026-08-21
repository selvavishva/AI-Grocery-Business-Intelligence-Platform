import ExcelJS from 'exceljs';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';

// Initialize pdfMake fonts
if (pdfMake.vfs === undefined && pdfFonts && pdfFonts.pdfMake) {
  pdfMake.vfs = pdfFonts.pdfMake.vfs;
}

/**
 * Generate Multi-sheet Professional Excel Workbook using ExcelJS
 */
export const generateMultiSheetExcel = async (storeProfile, data) => {
  const { products, sales, purchases, customers, vendors, expenses, cashBook, bankBook, metrics } = data;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = storeProfile.name;
  workbook.created = new Date();

  // Helper Header Stylist
  const styleHeader = (row) => {
    row.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: '1E3A8A' } // Deep Blue
      };
      cell.font = { color: { argb: 'FFFFFF' }, bold: true };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });
  };

  // Sheet 1: Executive Dashboard Summary
  const dashSheet = workbook.addWorksheet('Executive Dashboard');
  dashSheet.columns = [
    { header: 'KPI Metric', key: 'metric', width: 30 },
    { header: 'Value Amount (₹)', key: 'value', width: 25 },
    { header: 'Remarks / Status', key: 'remarks', width: 35 }
  ];
  styleHeader(dashSheet.getRow(1));

  dashSheet.addRows([
    { metric: "Today's Sales", value: metrics.todaySalesTotal, remarks: "Total revenue generated today" },
    { metric: "Today's Purchases", value: metrics.todayPurchaseTotal, remarks: "Vendor purchases recorded today" },
    { metric: "Today's Collections", value: metrics.todayCollectionTotal, remarks: "Cash & online payments collected" },
    { metric: "Today's Expenses", value: metrics.todayExpensesTotal, remarks: "Operational costs today" },
    { metric: "Total Vendor Outstanding", value: metrics.totalVendorOutstanding, remarks: "Payable dues to suppliers" },
    { metric: "Total Customer Pending", value: metrics.totalCustomerPending, remarks: "Receivable credit from customers" },
    { metric: "Cash in Hand", value: metrics.cashInHand, remarks: "Physical cash counter register" },
    { metric: "Bank Balance", value: metrics.bankBalance, remarks: "Digital / Bank balance" },
    { metric: "Net Profit (All-Time)", value: metrics.netProfitTotal, remarks: "Gross Sales - Purchases - Expenses" }
  ]);

  // Sheet 2: Sales Ledger
  const salesSheet = workbook.addWorksheet('Sales Ledger');
  salesSheet.columns = [
    { header: 'Invoice #', key: 'billNumber', width: 18 },
    { header: 'Date', key: 'date', width: 12 },
    { header: 'Customer', key: 'customerName', width: 22 },
    { header: 'Payment Mode', key: 'paymentMode', width: 15 },
    { header: 'Grand Total (₹)', key: 'grandTotal', width: 18 },
    { header: 'Paid (₹)', key: 'paidAmount', width: 15 },
    { header: 'Balance (₹)', key: 'balanceAmount', width: 15 },
    { header: 'Status', key: 'status', width: 12 }
  ];
  styleHeader(salesSheet.getRow(1));
  sales.forEach(s => salesSheet.addRow(s));

  // Sheet 3: Products & Inventory
  const prodSheet = workbook.addWorksheet('Inventory Stock');
  prodSheet.columns = [
    { header: 'SKU', key: 'sku', width: 18 },
    { header: 'Product Name', key: 'name', width: 30 },
    { header: 'Category', key: 'category', width: 20 },
    { header: 'Barcode', key: 'barcode', width: 16 },
    { header: 'Purchase Price (₹)', key: 'purchasePrice', width: 18 },
    { header: 'Selling Price (₹)', key: 'sellingPrice', width: 18 },
    { header: 'Stock Qty', key: 'currentStock', width: 12 },
    { header: 'Min Level', key: 'minimumStock', width: 12 },
    { header: 'Expiry Date', key: 'expiryDate', width: 14 }
  ];
  styleHeader(prodSheet.getRow(1));
  products.forEach(p => prodSheet.addRow(p));

  // Sheet 4: Customers
  const custSheet = workbook.addWorksheet('Customer Ledger');
  custSheet.columns = [
    { header: 'Customer Name', key: 'name', width: 25 },
    { header: 'Phone', key: 'phone', width: 15 },
    { header: 'Address', key: 'address', width: 30 },
    { header: 'Pending Dues (₹)', key: 'pendingAmount', width: 18 },
    { header: 'Loyalty Points', key: 'loyaltyPoints', width: 15 }
  ];
  styleHeader(custSheet.getRow(1));
  customers.forEach(c => custSheet.addRow(c));

  // Sheet 5: Vendors
  const vendSheet = workbook.addWorksheet('Vendor Ledger');
  vendSheet.columns = [
    { header: 'Vendor Name', key: 'name', width: 28 },
    { header: 'Phone', key: 'phone', width: 15 },
    { header: 'GSTIN', key: 'gstin', width: 20 },
    { header: 'Outstanding Due (₹)', key: 'outstandingBalance', width: 20 }
  ];
  styleHeader(vendSheet.getRow(1));
  vendors.forEach(v => vendSheet.addRow(v));

  // Sheet 6: Expenses
  const expSheet = workbook.addWorksheet('Daily Expenses');
  expSheet.columns = [
    { header: 'Date', key: 'date', width: 12 },
    { header: 'Category', key: 'category', width: 20 },
    { header: 'Title', key: 'title', width: 30 },
    { header: 'Amount (₹)', key: 'amount', width: 15 },
    { header: 'Payment Mode', key: 'paymentMode', width: 15 }
  ];
  styleHeader(expSheet.getRow(1));
  expenses.forEach(e => expSheet.addRow(e));

  // Write file
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `StoreLedger_FullReport_${new Date().toISOString().split('T')[0]}.xlsx`;
  anchor.click();
  window.URL.revokeObjectURL(url);
};

/**
 * Generate PDF Report using pdfmake
 */
export const generatePdfReport = (title, columns, data, storeProfile) => {
  const tableBody = [];
  // Table Header
  tableBody.push(columns.map(c => ({ text: c.header, style: 'tableHeader' })));

  // Table Rows
  data.forEach(item => {
    const row = columns.map(c => item[c.key]?.toString() || '');
    tableBody.push(row);
  });

  const docDefinition = {
    content: [
      { text: storeProfile.name.toUpperCase(), style: 'storeTitle' },
      { text: `${storeProfile.address} | GSTIN: ${storeProfile.gstin}`, style: 'subTitle' },
      { text: `Report: ${title}`, style: 'reportHeader' },
      { text: `Generated Date: ${new Date().toLocaleString()}`, style: 'metaDate' },
      { text: ' ', margin: [0, 5] },
      {
        table: {
          headerRows: 1,
          widths: columns.map(() => '*'),
          body: tableBody
        },
        layout: 'lightHorizontalLines'
      }
    ],
    styles: {
      storeTitle: { fontSize: 16, bold: true, color: '#1E3A8A', alignment: 'center' },
      subTitle: { fontSize: 9, color: '#475569', alignment: 'center', margin: [0, 2, 0, 10] },
      reportHeader: { fontSize: 13, bold: true, color: '#059669', margin: [0, 5, 0, 2] },
      metaDate: { fontSize: 8, italic: true, color: '#64748B', margin: [0, 0, 0, 10] },
      tableHeader: { bold: true, fontSize: 10, color: '#1E3A8A', fillColor: '#EFF6FF' }
    }
  };

  pdfMake.createPdf(docDefinition).download(`${title.replace(/ /g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
};
