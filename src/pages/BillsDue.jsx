import React, { useState, useEffect, useRef, useMemo } from 'react';
import axios from 'axios';
import {
  Receipt,
  Upload,
  Camera,
  FileText,
  Search,
  Bot,
  Calendar,
  Phone,
  ArrowRight,
  Clock,
  Sparkles,
  Plus,
  Trash2,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Download,
  Building2,
  Users,
  Check,
  AlertCircle,
  MessageCircle,
  X,
  FileSpreadsheet,
  Edit2,
  Maximize2,
  Save,
  CheckCircle,
  Activity
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { generateMultiSheetExcel } from '../utils/exportUtils';

const dataURLtoBlob = (dataurl) => {
  const arr = dataurl.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
};

export const BillsDue = () => {
  const {
    uploadedBills,
    addUploadedBill,
    updateUploadedBill,
    recordVendorPayment,
    recordCustomerCollection,
    vendors,
    customers,
    products,
    addPurchaseInvoice,
    addSaleInvoice,
    metrics,
    storeProfile,
    language,
    t,
    fmcgCompanies,
    recordCompanySelection
  } = useStore();

  const { user } = useAuth();

  // Tab States
  const [activeSubTab, setActiveSubTab] = useState('summary'); // summary, action-center, upload, gallery, timeline
  const [uploadedFileUrl, setUploadedFileUrl] = useState('');
  const [uploadType, setUploadType] = useState('vendor'); // vendor or customer

  // General Search and Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, vendor, customer
  const [filterStatus, setFilterStatus] = useState('all'); // all, Paid, Pending, Partial, Overdue

  // Lightbox / Bill Details State
  const [selectedLightboxBill, setSelectedLightboxBill] = useState(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [rotateAngle, setRotateAngle] = useState(0);
  const [isFullscreenImage, setIsFullscreenImage] = useState(false);
  const [isEditingDetails, setIsEditingDetails] = useState(false);

  // Edit fields for selected bill
  const [editBillFields, setEditBillFields] = useState({
    partyName: '',
    invoiceNumber: '',
    invoiceDate: '',
    dueDate: '',
    grandTotal: 0,
    paidAmount: 0,
    balanceAmount: 0,
    company: ''
  });

  // Timeline State
  const [timelineType, setTimelineType] = useState('vendor'); // vendor or customer
  const [timelinePartyId, setTimelinePartyId] = useState('');

  // Camera Capture States
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Upload/OCR Simulator Form States
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [filePreview, setFilePreview] = useState(null);
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrStep, setOcrStep] = useState(0);
  const [showOcrForm, setShowOcrForm] = useState(false);

  // Extracted OCR Form fields
  const [ocrPartyId, setOcrPartyId] = useState('');
  const [ocrCompany, setOcrCompany] = useState('');
  const [customOcrCompany, setCustomOcrCompany] = useState('');
  const [ocrBillNo, setOcrBillNo] = useState('');
  const [ocrDate, setOcrDate] = useState('');
  const [ocrDueDate, setOcrDueDate] = useState('');
  const [ocrItems, setOcrItems] = useState([]);
  const [ocrDiscount, setOcrDiscount] = useState(0);
  const [ocrGst, setOcrGst] = useState(0);
  const [ocrPaid, setOcrPaid] = useState(0);
  const [ocrTotal, setOcrTotal] = useState(0);

  // FMCG dropdown suggestion state in OCR form
  const [companySearchQuery, setCompanySearchQuery] = useState('');
  const [showOcrCompanyDropdown, setShowOcrCompanyDropdown] = useState(false);

  // Mock confidence rates for fields
  const ocrConfidence = {
    partyId: 98,
    company: 92,
    invoiceNumber: 52, // LOW CONFIDENCE (<= 70%)
    invoiceDate: 94,
    dueDate: 61, // LOW CONFIDENCE (<= 70%)
    discount: 99,
    gst: 98,
    total: 95,
    paid: 98
  };

  // Extracted Item inputs
  const [tempItemName, setTempItemName] = useState('');
  const [tempItemQty, setTempItemQty] = useState(1);
  const [tempItemRate, setTempItemRate] = useState(0);

  // Action Center Modals
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [activeTaskType, setActiveTaskType] = useState(''); // vendor or customer
  const [selectedTaskBill, setSelectedTaskBill] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [paymentRef, setPaymentRef] = useState('');

  // Local dates
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  // FMCG Suggester calculation bilingually
  const filteredFmcgCompanies = useMemo(() => {
    const sorted = [...fmcgCompanies].sort((a,b) => (b.count || 0) - (a.count || 0));
    if (!companySearchQuery.trim()) return sorted;
    const q = companySearchQuery.toLowerCase().trim();
    return sorted.filter(c => 
      c.en.toLowerCase().includes(q) || 
      (c.ta && c.ta.toLowerCase().includes(q))
    );
  }, [fmcgCompanies, companySearchQuery]);

  // Camera access setup
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraStream(stream);
      setCameraActive(true);
    } catch (err) {
      console.error('Camera streaming access error:', err);
      alert('Camera access failed. Please select or drop a file instead.');
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }
    setCameraActive(false);
    setCameraStream(null);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64Image = canvas.toDataURL('image/jpeg');
      setFilePreview(base64Image);
      setFileName(`Camera_Capture_${Date.now().toString().slice(-6)}.jpg`);
      stopCamera();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        setFilePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // OCR Simulator
  const runOcrEngine = async () => {
    if (!filePreview) {
      alert('Please upload a file or capture a photo first.');
      return;
    }
    setOcrScanning(true);
    setOcrStep(0);
    setShowOcrForm(false);

    // Upload to Node.js backend uploads/ directory
    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append('file', selectedFile);
      } else if (filePreview) {
        const blob = dataURLtoBlob(filePreview);
        formData.append('file', blob, 'camera_capture.jpg');
      }

      const res = await axios.post('http://localhost:5000/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadedFileUrl(res.data.fileUrl);
    } catch (err) {
      console.error('File upload to API server failed:', err);
      setUploadedFileUrl(filePreview);
    }

    const steps = [
      'Scanning invoice template structures...',
      'Recognizing optical character geometries...',
      'Mapping vendor items and unit rates...',
      'Extracting currency amounts and references...',
      'AI Analysis matching inventory list...'
    ];

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setOcrStep(currentStep);
      } else {
        clearInterval(timer);
        setOcrScanning(false);
        simulateOcrResults();
      }
    }, 400);
  };

  const simulateOcrResults = () => {
    const lowercaseName = fileName.toLowerCase();
    
    if (uploadType === 'vendor') {
      let matchedVendor = vendors[0];
      let docNumber = `VND-INV-${Math.floor(1000 + Math.random() * 9000)}`;
      let extractedItems = [];
      let totalAmount = 0;
      let company = 'Hindustan Unilever (HUL)';

      if (lowercaseName.includes('rice')) {
        matchedVendor = vendors.find(v => v.id === 'vend_1') || vendors[0];
        extractedItems = [{ productName: 'Ponni Boiled Rice 26kg Bag', qty: 10, price: 1350, total: 13500 }];
        totalAmount = 13500;
        company = 'Aachi';
      } else if (lowercaseName.includes('oil')) {
        matchedVendor = vendors.find(v => v.id === 'vend_2') || vendors[0];
        extractedItems = [{ productName: 'Gold Winner Sunflower Oil 1L Pouch', qty: 40, price: 128, total: 5120 }];
        totalAmount = 5120;
        company = 'CavinKare';
      } else if (lowercaseName.includes('soap') || lowercaseName.includes('unilever')) {
        matchedVendor = vendors.find(v => v.id === 'vend_4') || vendors[0];
        extractedItems = [{ productName: 'Hamam Bathing Soap 150g', qty: 100, price: 38, total: 3800 }];
        totalAmount = 3800;
        company = 'Hindustan Unilever (HUL)';
      } else {
        const randomVendorIndex = Math.floor(Math.random() * vendors.length);
        matchedVendor = vendors[randomVendorIndex];
        const randomProductIndex = Math.floor(Math.random() * products.length);
        const prod = products[randomProductIndex];
        extractedItems = [{ productName: prod.name, qty: 5, price: prod.purchasePrice, total: prod.purchasePrice * 5 }];
        totalAmount = prod.purchasePrice * 5;
        company = matchedVendor.company || 'ITC';
      }

      setOcrPartyId(matchedVendor.id);
      setOcrCompany(company);
      setCompanySearchQuery(company);
      setOcrBillNo(docNumber);
      setOcrDate(todayStr);
      setOcrDueDate(tomorrowStr);
      setOcrItems(extractedItems);
      setOcrGst(Math.round(totalAmount * 0.18)); // mock 18% GST
      setOcrDiscount(50);
      setOcrPaid(1000); // partially paid
      setOcrTotal(totalAmount + Math.round(totalAmount * 0.18) - 50);
    } else {
      // Customer slips
      let matchedCustomer = customers[0];
      let billNumber = `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
      let amount = 1850;

      if (lowercaseName.includes('suresh')) {
        matchedCustomer = customers.find(c => c.id === 'cust_1') || customers[0];
        amount = 1850;
      } else if (lowercaseName.includes('murugan')) {
        matchedCustomer = customers.find(c => c.id === 'cust_2') || customers[0];
        amount = 3200;
      } else {
        const randomCustomerIndex = Math.floor(Math.random() * customers.length);
        matchedCustomer = customers[randomCustomerIndex];
        amount = Math.floor(250 + Math.random() * 3000);
      }

      setOcrPartyId(matchedCustomer.id);
      setOcrCompany('');
      setCompanySearchQuery('');
      setOcrBillNo(billNumber);
      setOcrDate(todayStr);
      setOcrDueDate(tomorrowStr);
      setOcrItems([]);
      setOcrGst(0);
      setOcrDiscount(0);
      setOcrPaid(0);
      setOcrTotal(amount);
    }

    setShowOcrForm(true);
  };

  const handleAddOcrItem = () => {
    if (!tempItemName) return;
    const newItem = {
      productName: tempItemName,
      qty: Number(tempItemQty),
      price: Number(tempItemRate),
      total: Number(tempItemQty) * Number(tempItemRate)
    };
    setOcrItems(prev => [...prev, newItem]);
    
    // Recalculate Subtotal + GST - Discount
    const newSubtotal = ocrTotal - ocrGst + ocrDiscount + newItem.total;
    const computedGst = Math.round(newSubtotal * 0.18);
    setOcrGst(computedGst);
    setOcrTotal(newSubtotal + computedGst - ocrDiscount);

    setTempItemName('');
    setTempItemQty(1);
    setTempItemRate(0);
  };

  const handleRemoveOcrItem = (idx) => {
    const item = ocrItems[idx];
    setOcrItems(prev => prev.filter((_, i) => i !== idx));

    const newSubtotal = Math.max(0, ocrTotal - ocrGst + ocrDiscount - item.total);
    const computedGst = Math.round(newSubtotal * 0.18);
    setOcrGst(computedGst);
    setOcrTotal(newSubtotal + computedGst - ocrDiscount);
  };

  const handleSaveOcrBill = (e) => {
    e.preventDefault();
    if (!ocrPartyId) {
      alert('Please select a Customer or Vendor');
      return;
    }

    const isVendor = uploadType === 'vendor';
    let finalCompany = ocrCompany;
    if (isVendor && finalCompany && finalCompany.toLowerCase() === 'others') {
      if (!customOcrCompany.trim()) {
        alert(language === 'ta' ? 'நிறுவனத்தின் பெயரை உள்ளிடவும்' : 'Please enter custom company name');
        return;
      }
      finalCompany = customOcrCompany.trim();
    }

    // Save/record selected brand name dynamically
    if (finalCompany) {
      recordCompanySelection(finalCompany);
    }

    const balanceAmount = Math.max(0, ocrTotal - ocrPaid);
    
    // Construct main bill payload
    const billPayload = {
      type: uploadType,
      partyId: ocrPartyId,
      image: uploadedFileUrl || filePreview || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500',
      grandTotal: ocrTotal,
      paidAmount: Number(ocrPaid),
      balanceAmount,
      company: finalCompany,
      status: balanceAmount === 0 ? 'Paid' : Number(ocrPaid) > 0 ? 'Partial' : 'Pending'
    };

    if (isVendor) {
      const vend = vendors.find(v => v.id === ocrPartyId || v._id === ocrPartyId);
      billPayload.partyName = vend?.name || 'Unknown Vendor';
      billPayload.invoiceNumber = ocrBillNo;
      billPayload.invoiceDate = ocrDate;
      billPayload.dueDate = ocrDueDate;
      billPayload.items = ocrItems;
      billPayload.phone = vend?.phone || '';

      // Sync and Auto Create Purchase Entry
      const purchaseItems = ocrItems.map(item => {
        const prod = products.find(p => p.name === item.productName) || products[0];
        return {
          productId: prod?.id || prod?._id || `prod_${Date.now()}`,
          productName: item.productName,
          qty: item.qty,
          price: item.price,
          total: item.total
        };
      });

      const purchasePayload = {
        invoiceNumber: ocrBillNo,
        vendorId: ocrPartyId,
        vendorName: vend?.name || 'Sync Vendor',
        items: purchaseItems,
        subtotal: ocrTotal - ocrGst + ocrDiscount,
        gstAmount: ocrGst,
        discount: Number(ocrDiscount),
        grandTotal: ocrTotal,
        paidAmount: Number(ocrPaid),
        balanceAmount,
        status: balanceAmount === 0 ? 'Paid' : Number(ocrPaid) > 0 ? 'Partial' : 'Pending'
      };

      // Add uploaded bill and call context purchase invoice generator
      addUploadedBill(billPayload, user);
      addPurchaseInvoice(purchasePayload, user);
    } else {
      // Customer Bill mapping
      const cust = customers.find(c => c.id === ocrPartyId || c._id === ocrPartyId);
      billPayload.partyName = cust?.name || 'Unknown Customer';
      billPayload.billNumber = ocrBillNo;
      billPayload.billDate = ocrDate;
      billPayload.collectionDate = ocrDueDate;
      billPayload.phone = cust?.phone || '';

      const salePayload = {
        customerId: ocrPartyId,
        customerName: cust?.name || 'Sync Customer',
        customerPhone: cust?.phone || '',
        items: [{ productId: 'prod_101', productName: 'Sales Register Entry', qty: 1, price: ocrTotal, total: ocrTotal }],
        subtotal: ocrTotal,
        gstAmount: 0,
        discount: 0,
        grandTotal: ocrTotal,
        paidAmount: Number(ocrPaid),
        balanceAmount,
        paymentMode: Number(ocrPaid) > 0 ? 'Cash' : 'Pending',
        paymentDetails: { mode: 'Uploaded Bill Entry' },
        status: balanceAmount === 0 ? 'Paid' : Number(ocrPaid) > 0 ? 'Partial' : 'Pending'
      };

      addUploadedBill(billPayload, user);
      addSaleInvoice(salePayload, user);
    }

    // Reset Form
    setSelectedFile(null);
    setFileName('');
    setFilePreview(null);
    setShowOcrForm(false);
    setActiveSubTab('summary');
    setCustomOcrCompany('');
  };

  // Open Payment Collection Modal
  const openPaymentTaskModal = (taskType, bill) => {
    setActiveTaskType(taskType);
    setSelectedTaskBill(bill);
    setPaymentAmount(bill.balanceAmount);
    setPaymentRef(`PAY-REF-${Math.floor(1000 + Math.random() * 9000)}`);
    setShowPaymentModal(true);
  };

  const submitPaymentTask = (e) => {
    e.preventDefault();
    if (!paymentAmount || Number(paymentAmount) <= 0) return;

    const amt = Number(paymentAmount);

    if (activeTaskType === 'vendor') {
      recordVendorPayment(
        selectedTaskBill.partyId,
        selectedTaskBill.id,
        amt,
        paymentMode,
        paymentRef,
        todayStr,
        user
      );
    } else {
      recordCustomerCollection(
        selectedTaskBill.partyId,
        selectedTaskBill.id,
        amt,
        paymentMode,
        paymentRef,
        todayStr,
        user
      );
    }

    setShowPaymentModal(false);
  };

  // WhatsApp reminder generator
  const getWhatsAppLink = (bill) => {
    const text = language === 'ta'
      ? `வணக்கம் ${bill.partyName}, செல்வ ஸ்டோர் (Selvam Store).\nஉங்களது பில் ${bill.billNumber || bill.invoiceNumber} நிலுவைத் தொகை: ₹${bill.balanceAmount.toLocaleString()}.\nதயவுசெய்து பணத்தை செலுத்தவும். நன்றி!`
      : `Hello ${bill.partyName}, greetings from Selvam Store.\nYour outstanding balance for bill ${bill.billNumber || bill.invoiceNumber} is ₹${bill.balanceAmount.toLocaleString()}.\nKindly settle this at your convenience. Thank you!`;
    return `https://wa.me/91${bill.phone}?text=${encodeURIComponent(text)}`;
  };

  // Filter bills list
  const filteredBills = uploadedBills.filter(bill => {
    const matchesSearch =
      bill.partyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (bill.billNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (bill.invoiceNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (bill.company || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      bill.grandTotal.toString().includes(searchQuery);

    const matchesType =
      filterType === 'all' || bill.type === filterType;

    let matchesStatus = true;
    if (filterStatus !== 'all') {
      if (filterStatus === 'Overdue') {
        const isOverdue = bill.status !== 'Paid' && (bill.dueDate || bill.collectionDate) < todayStr;
        matchesStatus = isOverdue;
      } else {
        matchesStatus = bill.status === filterStatus;
      }
    }

    return matchesSearch && matchesType && matchesStatus;
  });

  // Tomorrow Action Center lists
  const tomorrowVendors = uploadedBills.filter(b => 
    b.type === 'vendor' && 
    b.status !== 'Paid' && 
    (b.dueDate === tomorrowStr || b.dueDate <= todayStr)
  );

  const tomorrowCustomers = uploadedBills.filter(b => 
    b.type === 'customer' && 
    b.status !== 'Paid' && 
    (b.collectionDate === tomorrowStr || b.collectionDate <= todayStr)
  );

  // Overdue count (>30 days check)
  const isMoreThan30DaysOverdue = (dateStr) => {
    if (!dateStr) return false;
    const diffTime = Math.abs(new Date(todayStr) - new Date(dateStr));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 30;
  };

  const overdue30DaysBills = uploadedBills.filter(b => 
    b.status !== 'Paid' && 
    ((b.type === 'vendor' && b.dueDate < todayStr && isMoreThan30DaysOverdue(b.dueDate)) ||
     (b.type === 'customer' && b.collectionDate < todayStr && isMoreThan30DaysOverdue(b.collectionDate)))
  );

  // Expected collections and payments
  const expectedTomorrowCollections = tomorrowCustomers.reduce((acc, curr) => acc + curr.balanceAmount, 0);
  const expectedTomorrowPayments = tomorrowVendors.reduce((acc, curr) => acc + curr.balanceAmount, 0);

  // Dynamic AI Insight triggers
  const getAiDueInsights = () => {
    const overdueVendors = uploadedBills.filter(b => b.type === 'vendor' && b.status !== 'Paid' && b.dueDate < todayStr);
    const overdueCustomers = uploadedBills.filter(b => b.type === 'customer' && b.status !== 'Paid' && b.collectionDate < todayStr);
    
    return {
      highPriorityVendors: overdueVendors.sort((a,b) => b.balanceAmount - a.balanceAmount).slice(0, 2),
      longPendingCustomers: overdueCustomers.sort((a,b) => b.balanceAmount - a.balanceAmount).slice(0, 2),
      overdue30Count: overdue30DaysBills.length,
      alwaysLateCustomers: customers.filter(c => c.notes?.toLowerCase().includes('weekly') || c.phone === '9842111002'), // Seed representation
      alwaysOnTimeCustomers: customers.filter(c => !c.notes?.toLowerCase().includes('weekly') && c.pendingAmount === 0),
      netTomorrowFlow: expectedTomorrowCollections - expectedTomorrowPayments
    };
  };

  const aiInsights = getAiDueInsights();

  // Selected Timeline History
  const getPartyTimeline = () => {
    if (!timelinePartyId) return [];
    
    if (timelineType === 'vendor') {
      const partyBills = uploadedBills.filter(b => b.type === 'vendor' && b.partyId === timelinePartyId);
      const list = [];
      partyBills.forEach(b => {
        list.push({
          date: b.invoiceDate,
          title: `Purchase Bill Extracted`,
          subtitle: `Invoice #${b.invoiceNumber}`,
          amount: b.grandTotal,
          type: 'purchase',
          badge: `Total Amount`
        });

        if (b.paidAmount > 0) {
          list.push({
            date: b.invoiceDate,
            title: `Payment Cleared`,
            subtitle: `Paid toward #${b.invoiceNumber}`,
            amount: b.paidAmount,
            type: 'payment',
            badge: `Disbursed`
          });
        }
      });
      return list.sort((a,b) => new Date(b.date) - new Date(a.date));
    } else {
      const partyBills = uploadedBills.filter(b => b.type === 'customer' && b.partyId === timelinePartyId);
      const list = [];
      partyBills.forEach(b => {
        list.push({
          date: b.billDate,
          title: `Credit Purchase Record`,
          subtitle: `Bill #${b.billNumber}`,
          amount: b.grandTotal,
          type: 'purchase',
          badge: `Invoiced`
        });

        if (b.paidAmount > 0) {
          list.push({
            date: b.billDate,
            title: `Credit Settlement Collected`,
            subtitle: `Received toward #${b.billNumber}`,
            amount: b.paidAmount,
            type: 'payment',
            badge: `Collected`
          });
        }
      });
      return list.sort((a,b) => new Date(b.date) - new Date(a.date));
    }
  };

  const partyTimelineList = getPartyTimeline();

  // Open Edit view inside Details Modal
  const handleOpenDetails = (bill) => {
    setSelectedLightboxBill(bill);
    setZoomScale(1);
    setRotateAngle(0);
    setIsFullscreenImage(false);
    setIsEditingDetails(false);

    setEditBillFields({
      partyName: bill.partyName || '',
      invoiceNumber: bill.invoiceNumber || bill.billNumber || '',
      invoiceDate: bill.invoiceDate || bill.billDate || '',
      dueDate: bill.dueDate || bill.collectionDate || '',
      grandTotal: bill.grandTotal || 0,
      paidAmount: bill.paidAmount || 0,
      balanceAmount: bill.balanceAmount || 0,
      company: bill.company || ''
    });
  };

  const handleSaveChangesBillDetails = () => {
    if (!selectedLightboxBill) return;

    const newBalance = Math.max(0, editBillFields.grandTotal - editBillFields.paidAmount);
    const updated = {
      ...selectedLightboxBill,
      partyName: editBillFields.partyName,
      invoiceNumber: selectedLightboxBill.type === 'vendor' ? editBillFields.invoiceNumber : undefined,
      billNumber: selectedLightboxBill.type === 'customer' ? editBillFields.invoiceNumber : undefined,
      invoiceDate: selectedLightboxBill.type === 'vendor' ? editBillFields.invoiceDate : undefined,
      billDate: selectedLightboxBill.type === 'customer' ? editBillFields.invoiceDate : undefined,
      dueDate: selectedLightboxBill.type === 'vendor' ? editBillFields.dueDate : undefined,
      collectionDate: selectedLightboxBill.type === 'customer' ? editBillFields.dueDate : undefined,
      grandTotal: Number(editBillFields.grandTotal),
      paidAmount: Number(editBillFields.paidAmount),
      balanceAmount: newBalance,
      company: editBillFields.company,
      status: newBalance === 0 ? 'Paid' : Number(editBillFields.paidAmount) > 0 ? 'Partial' : 'Pending'
    };

    updateUploadedBill(selectedLightboxBill.id, updated);
    setSelectedLightboxBill(updated);
    setIsEditingDetails(false);
  };

  return (
    <div className="space-y-6 text-xs antialiased font-semibold">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-sm">
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Receipt className="w-6 h-6 text-brand-600 dark:text-brand-500" />
            {language === 'ta' ? 'பில்கள் & நிலுவைகள் மேலாண்மை' : 'Bills & Due Management'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">
            {language === 'ta' 
              ? 'சரக்கு சப்ளையர் பில்கள், வாடிக்கையாளர் நிலுவைகள் மற்றும் ஸ்மார்ட் கேமரா OCR தானியங்கி கடன் கணக்குகளை நிர்வகிக்கவும்.'
              : 'OCR invoice extraction, digital document vault, pending collections, vendor payments, and AI-powered cashflow forecasting.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => generateMultiSheetExcel(storeProfile, { vendors, products: [], sales: [], purchases: [], customers, expenses: [], metrics })}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-extrabold hover:bg-emerald-500/20 transition-all shadow-sm text-xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> {language === 'ta' ? 'எக்செல் அறிக்கை' : 'Export Excel'}
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex flex-wrap items-center border-b border-slate-200 dark:border-slate-800 gap-2 bg-white dark:bg-slate-950 p-2.5 rounded-2xl">
        <button
          onClick={() => setActiveSubTab('summary')}
          className={`px-4 py-2.5 font-black text-xs rounded-xl transition-all ${
            activeSubTab === 'summary'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          📈 {language === 'ta' ? 'கண்ணோட்டம்' : 'Dashboard Summary'}
        </button>
        <button
          onClick={() => setActiveSubTab('action-center')}
          className={`px-4 py-2.5 font-black text-xs rounded-xl relative transition-all ${
            activeSubTab === 'action-center'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          🎯 {language === 'ta' ? 'தினசரி கடமைகள்' : 'Tomorrow Tasks'}
          {(tomorrowVendors.length + tomorrowCustomers.length) > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white font-extrabold text-[9px] flex items-center justify-center animate-bounce">
              {tomorrowVendors.length + tomorrowCustomers.length}
            </span>
          )}
        </button>
        <button
          onClick={() => { setActiveSubTab('upload'); setShowOcrForm(false); setFilePreview(null); }}
          className={`px-4 py-2.5 font-black text-xs rounded-xl transition-all ${
            activeSubTab === 'upload'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          📷 {language === 'ta' ? 'பில் பதிவேற்றம் (OCR)' : 'Upload Bill & OCR'}
        </button>
        <button
          onClick={() => setActiveSubTab('gallery')}
          className={`px-4 py-2.5 font-black text-xs rounded-xl transition-all ${
            activeSubTab === 'gallery'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          🖼️ {language === 'ta' ? 'பில் தொகுப்பு' : 'Bill Gallery'}
        </button>
        <button
          onClick={() => setActiveSubTab('timeline')}
          className={`px-4 py-2.5 font-black text-xs rounded-xl transition-all ${
            activeSubTab === 'timeline'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          ⏳ {language === 'ta' ? 'பரிவர்த்தனை காலவரிசை' : 'Bill Timeline'}
        </button>
      </div>

      {/* SUB TAB: SUMMARY */}
      {activeSubTab === 'summary' && (
        <div className="space-y-6">
          {/* KPI Display */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center shadow-sm">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                  {language === 'ta' ? 'வாடிக்கையாளர் மொத்த கடன்' : 'Total Customer Pending'}
                </span>
                <p className="text-xl font-black text-red-500 font-mono mt-1">₹{metrics.totalCustomerPending.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/60 flex items-center justify-center text-red-600">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center shadow-sm">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                  {language === 'ta' ? 'சப்ளையர் மொத்த பாக்கி' : 'Total Vendor Due'}
                </span>
                <p className="text-xl font-black text-amber-500 font-mono mt-1">₹{metrics.totalVendorOutstanding.toLocaleString()}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center text-amber-600">
                <Building2 className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center shadow-sm">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                  {language === 'ta' ? 'இன்று பதிவேற்றிய பில்கள்' : 'Bills Uploaded Today'}
                </span>
                <p className="text-xl font-black text-brand-600 dark:text-brand-400 font-mono mt-1">
                  {uploadedBills.filter(b => b.uploadDate === todayStr).length}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 flex items-center justify-center text-brand-600">
                <Upload className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center shadow-sm">
              <div>
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                  {language === 'ta' ? 'காலாவதியான பில்கள் (>30 நாட்கள்)' : 'Overdue Bills (>30 Days)'}
                </span>
                <p className="text-xl font-black text-purple-600 font-mono mt-1">{overdue30DaysBills.length}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center text-purple-600">
                <Clock className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-emerald-500/25 bg-emerald-50/20 dark:bg-emerald-950/20">
              <span className="text-[10px] font-extrabold uppercase text-emerald-600 tracking-wider">💰 Expected Collection Tomorrow</span>
              <p className="text-2xl font-black text-emerald-600 font-mono mt-1">₹{expectedTomorrowCollections.toLocaleString()}</p>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1 font-bold">From {tomorrowCustomers.length} credit customers scheduled.</p>
            </div>
            <div className="p-4 rounded-2xl border border-rose-500/25 bg-rose-50/20 dark:bg-rose-950/20">
              <span className="text-[10px] font-extrabold uppercase text-rose-600 tracking-wider">🧾 Expected Payments Tomorrow</span>
              <p className="text-2xl font-black text-rose-600 font-mono mt-1">₹{expectedTomorrowPayments.toLocaleString()}</p>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-1 font-bold">Payable to {tomorrowVendors.length} vendors with pending invoices.</p>
            </div>
          </div>

          {/* AI Insights and Recent Uploads Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* AI Insights Card */}
            <div className="lg:col-span-2 p-5 rounded-2xl border border-brand-500/20 bg-brand-50/5 dark:bg-brand-950/10 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 border-b border-brand-500/20 pb-3">
                <div className="w-8 h-8 rounded-xl bg-brand-500/20 flex items-center justify-center text-brand-600 dark:text-brand-400">
                  <Bot className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-800 dark:text-white text-sm">AI Smart Cashflow & Due Insights</h3>
                  <p className="text-[10px] text-slate-400 font-bold">Heuristic analytics on pending bills and payer profiles</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                <div className="space-y-2 bg-slate-100/50 dark:bg-slate-900/50 p-3.5 rounded-xl border">
                  <p className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">⚠️ Urgent Vendor Outstandings</p>
                  {aiInsights.highPriorityVendors.length > 0 ? (
                    <ul className="list-disc pl-4 space-y-1">
                      {aiInsights.highPriorityVendors.map(b => (
                        <li key={b.id}>
                          <strong>{b.partyName}</strong>: Due ₹{b.balanceAmount} (Invoice {b.invoiceNumber}, due {b.dueDate})
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-400">No overdue vendor invoices. Outstanding levels are healthy.</p>
                  )}
                </div>

                <div className="space-y-2 bg-slate-100/50 dark:bg-slate-900/50 p-3.5 rounded-xl border">
                  <p className="font-bold text-red-650 flex items-center gap-1">🚨 Long Outstanding Credit Customers</p>
                  {aiInsights.longPendingCustomers.length > 0 ? (
                    <ul className="list-disc pl-4 space-y-1">
                      {aiInsights.longPendingCustomers.map(b => (
                        <li key={b.id}>
                          <strong>{b.partyName}</strong>: Pending ₹{b.balanceAmount} (Unsettled since {b.billDate})
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-400">All customer credits are active and within standard credit periods.</p>
                  )}
                </div>

                <div className="space-y-2 bg-slate-100/50 dark:bg-slate-900/50 p-3.5 rounded-xl border">
                  <p className="font-bold text-purple-700 dark:text-purple-400">📅 Overdue Over 30 Days</p>
                  <p>There are <span className="font-bold text-purple-600 dark:text-purple-400">{aiInsights.overdue30Count} bills</span> overdue by more than 30 days. Priority collection recommended.</p>
                  {overdue30DaysBills.slice(0, 1).map(b => (
                    <span key={b.id} className="block text-[10px] text-slate-500 font-mono">
                      * Oldest: {b.partyName} (₹{b.balanceAmount}, due {b.dueDate || b.collectionDate})
                    </span>
                  ))}
                </div>

                <div className="space-y-2 bg-slate-100/50 dark:bg-slate-900/50 p-3.5 rounded-xl border">
                  <p className="font-bold text-emerald-700 dark:text-emerald-400">⚡ Cash Flow Forecast (Tomorrow)</p>
                  <p>
                    Expected collections: <strong className="text-emerald-600">₹{expectedTomorrowCollections}</strong><br />
                    Expected payables: <strong className="text-rose-600">₹{expectedTomorrowPayments}</strong>
                  </p>
                  <div className={`p-1.5 rounded text-center text-[10px] font-bold ${aiInsights.netTomorrowFlow >= 0 ? 'bg-emerald-100/60 text-emerald-800' : 'bg-red-100/60 text-red-800'}`}>
                    Net cash position change: ₹{aiInsights.netTomorrowFlow}
                  </div>
                </div>
              </div>

              <div className="bg-slate-100 dark:bg-slate-800 p-3.5 rounded-xl text-[10.5px] border border-dashed text-slate-500 dark:text-slate-400 flex items-start gap-2">
                <span className="text-base">💡</span>
                <div>
                  <strong>Payment Habits Insight:</strong> Suresh Kumar always settles bills on time (average 2 days). Murugan Kirana is categorized as "Late Payer". Priority should be given to follow-up on Murugan Kirana accounts to prevent cash bottlenecks.
                </div>
              </div>
            </div>

            {/* Recently Uploaded Bills */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-sm">
              <h3 className="font-extrabold text-slate-800 dark:text-white text-sm">Recently Uploaded Bills</h3>
              <div className="space-y-3">
                {uploadedBills.slice(0, 4).map(b => (
                  <div
                    key={b.id}
                    onClick={() => handleOpenDetails(b)}
                    className="p-2.5 rounded-xl border hover:border-brand-500 cursor-pointer flex gap-3 items-center bg-slate-50/50 dark:bg-slate-950/20 transition-all hover:shadow-sm"
                  >
                    <img
                      src={b.image}
                      alt="Bill Thumbnail"
                      className="w-10 h-10 object-cover rounded-lg border bg-white shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5 font-bold">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold truncate text-[11px] text-slate-900 dark:text-slate-200">{b.partyName}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-black uppercase ${b.type === 'vendor' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60' : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60'}`}>
                          {b.type === 'vendor' ? 'Vendor' : 'Cust'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 truncate"># {b.invoiceNumber || b.billNumber} | {b.uploadDate}</p>
                      <div className="flex justify-between items-center pt-0.5 font-mono">
                        <span className="font-black text-slate-800 dark:text-slate-200">₹{b.grandTotal}</span>
                        <span className={`text-[9px] font-black ${b.status === 'Paid' ? 'text-emerald-600' : 'text-red-500'}`}>
                          {b.status === 'Paid' ? 'Paid' : `Due: ₹${b.balanceAmount}`}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB: TOMORROW ACTION CENTER */}
      {activeSubTab === 'action-center' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Vendors to Pay Column */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">🧾</span>
                  <div>
                    <h3 className="font-black text-slate-800 dark:text-white text-sm">Vendors to Pay Tomorrow / Overdue</h3>
                    <p className="text-[10px] text-slate-400 font-bold">Total tomorrow payments: ₹{expectedTomorrowPayments.toLocaleString()}</p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[10px]">{tomorrowVendors.length} Items</span>
              </div>

              <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
                {tomorrowVendors.length > 0 ? (
                  tomorrowVendors.map(b => {
                    const isOverdue = b.dueDate < todayStr;
                    return (
                      <div key={b.id} className="p-3.5 rounded-xl border bg-slate-50/50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 space-y-3 hover:shadow-sm transition-shadow">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-extrabold text-[12px] text-slate-800 dark:text-white">{b.partyName}</h4>
                            <p className="text-[10px] text-slate-400">Inv #{b.invoiceNumber} | Due: {b.dueDate}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${isOverdue ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-amber-100 text-amber-800 border border-amber-200'}`}>
                            {isOverdue ? 'Overdue!' : 'Due Tomorrow'}
                          </span>
                        </div>

                        <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-2 rounded-lg border">
                          <div>
                            <span className="text-[8.5px] uppercase font-bold text-slate-400">Pending Payable</span>
                            <p className="text-base font-mono font-black text-slate-800 dark:text-slate-100">₹{b.balanceAmount.toLocaleString()}</p>
                          </div>
                          <div>
                            <span className="text-[8.5px] uppercase font-bold text-slate-400">Priority</span>
                            <p className={`font-bold text-[10px] text-right ${isOverdue ? 'text-red-600 animate-pulse' : 'text-amber-600'}`}>
                              {isOverdue ? 'HIGH' : 'MEDIUM'}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <a
                            href={`tel:${b.phone || '9842055667'}`}
                            className="flex-1 text-center py-2 rounded-lg border bg-white dark:bg-slate-900 font-bold hover:bg-slate-100 text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1 shadow-sm transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5 text-brand-600" /> Call Vendor
                          </a>
                          <button
                            onClick={() => openPaymentTaskModal('vendor', b)}
                            className="flex-1 py-2 rounded-lg bg-brand-600 text-white font-bold hover:bg-brand-700 flex items-center justify-center gap-1 shadow-md transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" /> Mark as Paid
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-slate-400 bg-slate-50 dark:bg-slate-950/20 rounded-xl border border-dashed">
                    <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                    No vendor bills due tomorrow or overdue. Great job!
                  </div>
                )}
              </div>
            </div>

            {/* Customers to Collect Column */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">💰</span>
                  <div>
                    <h3 className="font-black text-slate-800 dark:text-white text-sm">Customers to Collect Tomorrow / Overdue</h3>
                    <p className="text-[10px] text-slate-400 font-bold">Expected Collections tomorrow: ₹{expectedTomorrowCollections.toLocaleString()}</p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">{tomorrowCustomers.length} Items</span>
              </div>

              <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
                {tomorrowCustomers.length > 0 ? (
                  tomorrowCustomers.map(b => {
                    const isOverdue = b.collectionDate < todayStr;
                    return (
                      <div key={b.id} className="p-3.5 rounded-xl border bg-slate-50/50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 space-y-3 hover:shadow-sm transition-shadow">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-extrabold text-[12px] text-slate-800 dark:text-white">{b.partyName}</h4>
                            <p className="text-[10px] text-slate-400">Bill #{b.billNumber} | Scheduled: {b.collectionDate}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${isOverdue ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'}`}>
                            {isOverdue ? 'Overdue!' : 'Schedule Tomorrow'}
                          </span>
                        </div>

                        <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-2 rounded-lg border">
                          <div>
                            <span className="text-[8.5px] uppercase font-bold text-slate-400">Pending Collection</span>
                            <p className="text-base font-mono font-black text-slate-800 dark:text-slate-100">₹{b.balanceAmount.toLocaleString()}</p>
                          </div>
                          <div>
                            <span className="text-[8.5px] uppercase font-bold text-slate-400">Contact Number</span>
                            <p className="font-bold text-[10.5px] font-mono text-slate-700 dark:text-slate-300">
                              {b.phone}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <a
                            href={`tel:${b.phone}`}
                            className="p-2 rounded-lg border bg-white dark:bg-slate-900 font-bold hover:bg-slate-100 text-slate-700 dark:text-slate-300 flex items-center justify-center shadow-sm"
                            title="Call customer phone"
                          >
                            <Phone className="w-4 h-4 text-brand-600" />
                          </a>
                          <a
                            href={getWhatsAppLink(b)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-2 rounded-lg border bg-emerald-50 text-emerald-700 border-emerald-300 font-bold hover:bg-emerald-100 flex items-center justify-center gap-1.5 shadow-sm transition-colors text-center"
                          >
                            <MessageCircle className="w-4 h-4 text-emerald-600" /> Send Reminder
                          </a>
                          <button
                            onClick={() => openPaymentTaskModal('customer', b)}
                            className="flex-1 py-2 rounded-lg bg-brand-600 text-white font-bold hover:bg-brand-700 flex items-center justify-center gap-1 shadow-md transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" /> Mark Collected
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-8 text-slate-400 bg-slate-50 dark:bg-slate-950/20 rounded-xl border border-dashed">
                    <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                    All collections for tomorrow are fully completed.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB: UPLOAD & OCR SCANNER */}
      {activeSubTab === 'upload' && (
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6 shadow-sm">
          <div className="flex items-center gap-2 border-b pb-3">
            <span className="text-xl">📥</span>
            <div>
              <h3 className="font-extrabold text-slate-800 dark:text-white text-base">Verify OCR Invoice extraction</h3>
              <p className="text-xs text-slate-400">Upload vendor receipts or customer credit slips to automatically register financial ledgers.</p>
            </div>
          </div>

          <div className="flex gap-4 border-b pb-3 text-xs font-bold">
            <button
              onClick={() => { setUploadType('vendor'); setShowOcrForm(false); setFilePreview(null); }}
              className={`pb-2 border-b-2 px-3 ${uploadType === 'vendor' ? 'border-brand-600 text-brand-600 font-black' : 'border-transparent text-slate-400'}`}
            >
              🚚 Vendor Inward Invoice
            </button>
            <button
              onClick={() => { setUploadType('customer'); setShowOcrForm(false); setFilePreview(null); }}
              className={`pb-2 border-b-2 px-3 ${uploadType === 'customer' ? 'border-brand-600 text-brand-600 font-black' : 'border-transparent text-slate-400'}`}
            >
              👤 Customer Sales Invoice
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Upload Area */}
            <div className="lg:col-span-5 space-y-4">
              <h4 className="font-bold text-slate-700 dark:text-slate-300">File Attachment or Camera Capture</h4>

              {cameraActive ? (
                <div className="relative rounded-xl overflow-hidden border bg-black aspect-video flex items-center justify-center">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
                  <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-bold flex items-center gap-1.5 shadow"
                    >
                      <Camera className="w-4 h-4" /> Capture Photo
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-4 py-2 bg-slate-800 text-white hover:bg-slate-700 rounded-lg font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 text-center bg-slate-50/50 dark:bg-slate-950/20 hover:bg-slate-100/50 transition-all flex flex-col items-center justify-center gap-3 relative min-h-[220px]">
                  {filePreview ? (
                    <div className="relative w-full h-full max-h-[200px] flex items-center justify-center overflow-hidden rounded-lg">
                      <img src={filePreview} alt="Upload Preview" className="max-h-[180px] rounded border bg-white object-contain" />
                      <button
                        onClick={() => { setFilePreview(null); setSelectedFile(null); setFileName(''); }}
                        className="absolute top-1 right-1 p-1 bg-red-650 hover:bg-red-750 text-white rounded-full"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-10 h-10 text-slate-400 animate-bounce" />
                      <div>
                        <p className="font-bold text-slate-600 dark:text-slate-300">Drag and drop document here</p>
                        <p className="text-[10px] text-slate-400 mt-1">Supports JPG, PNG, HEIC, PDF formats</p>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <label className="px-3.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 font-bold hover:bg-slate-300 cursor-pointer text-[11px] shadow-sm">
                          Browse Local
                          <input type="file" onChange={handleFileChange} accept="image/*,application/pdf" className="hidden" />
                        </label>
                        <button
                          type="button"
                          onClick={startCamera}
                          className="px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm"
                        >
                          <Camera className="w-3.5 h-3.5" /> Mobile Camera
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {fileName && (
                <div className="p-2.5 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-between font-mono text-[10.5px]">
                  <span className="truncate max-w-[80%]">📄 {fileName}</span>
                  <span className="text-[9.5px] text-emerald-600 font-bold">Ready</span>
                </div>
              )}

              <button
                type="button"
                onClick={runOcrEngine}
                disabled={!filePreview || ocrScanning}
                className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold flex items-center justify-center gap-1.5 shadow-md disabled:bg-slate-400 disabled:cursor-not-allowed transition-all text-xs"
              >
                <Sparkles className="w-4 h-4 animate-spin" />
                {ocrScanning ? 'AI Engine Extracting...' : 'Analyze Bill (பில் பகுப்பாய்வு)'}
              </button>

              {ocrScanning && (
                <div className="space-y-2 p-4 rounded-xl border border-brand-500/30 bg-brand-500/5 relative overflow-hidden">
                  <div className="absolute left-0 right-0 top-0 h-0.5 bg-brand-500/60 animate-pulse shadow-[0_0_10px_2px_rgba(59,130,246,0.5)]"></div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-brand-500 animate-ping"></span>
                    <span className="font-bold text-[11px] text-brand-600">OCR AI Progress</span>
                  </div>
                  <p className="text-[10.5px] text-slate-600 dark:text-slate-400 font-mono italic">
                    {['Scanning invoice template structures...',
                      'Recognizing optical character geometries...',
                      'Mapping vendor items and unit rates...',
                      'Extracting currency amounts and references...',
                      'AI Analysis matching inventory list...'][ocrStep]}
                  </p>
                </div>
              )}
            </div>

            {/* Editable Form Column */}
            <div className="lg:col-span-7 border-l dark:border-slate-800 lg:pl-6 space-y-4">
              {showOcrForm ? (
                <form onSubmit={handleSaveOcrBill} className="space-y-4 text-slate-800 dark:text-slate-100">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h4 className="font-bold text-slate-800 dark:text-white flex items-center gap-1">
                      <CheckCircle className="w-4.5 h-4.5 text-emerald-600" /> Verify Extracted Structured Data
                    </h4>
                    <span className="px-2 py-0.5 bg-emerald-105/10 text-emerald-700 text-[10px] font-black rounded-lg border border-emerald-200">
                      AI Confidence: 88%
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="font-bold text-slate-500 block mb-1">
                        {uploadType === 'vendor' ? 'Vendor Name' : 'Customer Name'} *
                      </label>
                      {uploadType === 'vendor' ? (
                        <select
                          required
                          value={ocrPartyId}
                          onChange={e => setOcrPartyId(e.target.value)}
                          className="erp-input w-full"
                        >
                          <option value="">-- Choose Vendor --</option>
                          {vendors.map(v => (
                            <option key={v.id} value={v.id}>{v.name}</option>
                          ))}
                        </select>
                      ) : (
                        <select
                          required
                          value={ocrPartyId}
                          onChange={e => setOcrPartyId(e.target.value)}
                          className="erp-input w-full"
                        >
                          <option value="">-- Choose Customer --</option>
                          {customers.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      )}
                    </div>

                    {/* FMCG Company Selector bilingually */}
                    {uploadType === 'vendor' && (
                      <div className="space-y-2">
                        <div className="relative">
                          <label className="font-bold text-slate-500 block mb-1">FMCG Company Name</label>
                          <div className="flex items-center gap-1 bg-slate-150/40 dark:bg-slate-800 border rounded-xl p-1 px-2.5">
                            <input
                              type="text"
                              placeholder="e.g. Britannia, ITC..."
                              value={ocrCompany}
                              onChange={e => {
                                setOcrCompany(e.target.value);
                                setCompanySearchQuery(e.target.value);
                                setShowOcrCompanyDropdown(true);
                              }}
                              onFocus={() => setShowOcrCompanyDropdown(true)}
                              className="w-full bg-transparent focus:outline-none text-xs font-bold py-1.5"
                            />
                          </div>
                          {showOcrCompanyDropdown && (
                            <div className="absolute top-16 left-0 right-0 max-h-40 overflow-y-auto bg-white dark:bg-slate-900 border rounded-xl shadow-xl z-50 p-1.5 flex flex-col">
                              {filteredFmcgCompanies.length === 0 ? (
                                <>
                                  <div className="p-2 text-slate-550 dark:text-slate-450 italic font-semibold text-[10.5px]">
                                    No matching company found
                                  </div>
                                  {companySearchQuery.trim() && (
                                    <>
                                      <hr className="border-slate-100 dark:border-slate-800 my-1" />
                                      <div
                                        onClick={() => {
                                          const newCompany = companySearchQuery.trim();
                                          setOcrCompany(newCompany);
                                          setCompanySearchQuery(newCompany);
                                          recordCompanySelection(newCompany);
                                          setShowOcrCompanyDropdown(false);
                                        }}
                                        className="p-2 text-left hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer font-bold text-brand-600 text-[10.5px]"
                                      >
                                        + Add "{companySearchQuery.trim()}"
                                      </div>
                                    </>
                                  )}
                                </>
                              ) : (
                                <>
                                  {filteredFmcgCompanies.map(c => {
                                    const displayName = language === 'ta' ? (c.ta || c.en) : c.en;
                                    const isSelected = ocrCompany.toLowerCase() === c.en.toLowerCase();
                                    return (
                                      <div
                                        key={c.en}
                                        onClick={() => {
                                          setOcrCompany(c.en);
                                          setCompanySearchQuery(c.en);
                                          setShowOcrCompanyDropdown(false);
                                        }}
                                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer flex justify-between items-center text-[10.5px]"
                                      >
                                        <div className="flex items-center gap-1.5">
                                          <span className={isSelected ? "text-brand-650 font-bold" : "text-slate-400"}>✓</span>
                                          <span className={isSelected ? 'text-brand-650 font-bold' : ''}>{displayName}</span>
                                        </div>
                                      </div>
                                    );
                                  })}

                                  <hr className="border-slate-100 dark:border-slate-800 my-1" />
                                  <div
                                    onClick={() => {
                                      const newCompany = companySearchQuery.trim() || (language === 'ta' ? 'புதிய நிறுவனம்' : 'New Company');
                                      setOcrCompany(newCompany);
                                      setCompanySearchQuery(newCompany);
                                      recordCompanySelection(newCompany);
                                      setShowOcrCompanyDropdown(false);
                                    }}
                                    className="p-2 text-left hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer font-bold text-brand-600 text-[10.5px]"
                                  >
                                    {companySearchQuery.trim() ? `+ Add "${companySearchQuery.trim()}"` : '+ Add New Company'}
                                  </div>
                                </>
                              )}
                            </div>
                          )}
                        </div>

                        {ocrCompany && ocrCompany.toLowerCase() === 'others' && (
                          <div>
                            <label className="font-bold text-slate-500 block mb-1">
                              {language === 'ta' ? 'நிறுவனத்தின் பெயர்' : 'Enter Company Name'} *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder={language === 'ta' ? 'விநியோகஸ்தர் நிறுவன பெயர்...' : 'Enter custom company name...'}
                              value={customOcrCompany}
                              onChange={e => setCustomOcrCompany(e.target.value)}
                              className="w-full bg-slate-150/40 dark:bg-slate-800 border rounded-xl p-2.5 focus:outline-none text-xs font-bold"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* LOW CONFIDENCE FIELDS ENFORCING (Invoice Number & Due Date) */}
                    <div>
                      <div className="flex justify-between items-center">
                        <label className="font-bold text-slate-500 block mb-1">
                          {uploadType === 'vendor' ? 'Invoice Number' : 'Bill Number'} *
                        </label>
                        <span className="text-[9px] font-bold text-rose-500 animate-pulse">Low Confidence ({ocrConfidence.invoiceNumber}%)</span>
                      </div>
                      <input
                        type="text"
                        required
                        value={ocrBillNo}
                        onChange={e => setOcrBillNo(e.target.value)}
                        className="w-full bg-amber-50 dark:bg-amber-950/20 border border-amber-300 focus:border-amber-500 rounded-xl p-2 text-xs font-mono font-bold focus:outline-none"
                      />
                      <span className="text-[9.5px] text-amber-600 block mt-0.5">⚠️ Verify field - low OCR confidence</span>
                    </div>

                    <div>
                      <label className="font-bold text-slate-500 block mb-1">
                        {uploadType === 'vendor' ? 'Invoice Date' : 'Bill Date'} *
                      </label>
                      <input
                        type="date"
                        required
                        value={ocrDate}
                        onChange={e => setOcrDate(e.target.value)}
                        className="erp-input w-full font-mono"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center">
                        <label className="font-bold text-slate-500 block mb-1">
                          {uploadType === 'vendor' ? 'Due Date' : 'Scheduled Collection'} *
                        </label>
                        <span className="text-[9px] font-bold text-rose-500 animate-pulse">Low Confidence ({ocrConfidence.dueDate}%)</span>
                      </div>
                      <input
                        type="date"
                        required
                        value={ocrDueDate}
                        onChange={e => setOcrDueDate(e.target.value)}
                        className="w-full bg-amber-50 dark:bg-amber-950/20 border border-amber-300 focus:border-amber-500 rounded-xl p-2 text-xs font-mono font-bold focus:outline-none"
                      />
                      <span className="text-[9.5px] text-amber-600 block mt-0.5">⚠️ Verify date - low OCR confidence</span>
                    </div>
                  </div>

                  {/* ITEM GRID LIST (Only for vendors) */}
                  {uploadType === 'vendor' && (
                    <div className="space-y-2 border-t pt-3">
                      <label className="font-bold text-slate-500 block">Extract Itemized Product Grid</label>
                      <div className="border rounded-xl overflow-x-auto bg-slate-50/50 dark:bg-slate-950/20">
                        <table className="w-full text-left text-[11px] border-collapse">
                          <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold uppercase">
                            <tr>
                              <th className="p-2">Product Name</th>
                              <th className="p-2 text-right">Qty</th>
                              <th className="p-2 text-right">Rate</th>
                              <th className="p-2 text-right">Total (₹)</th>
                              <th className="p-2 text-center">Delete</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y font-bold">
                            {ocrItems.map((item, idx) => (
                              <tr key={idx} className="hover:bg-slate-105 dark:hover:bg-slate-900">
                                <td className="p-2">{item.productName}</td>
                                <td className="p-2 text-right font-mono">{item.qty}</td>
                                <td className="p-2 text-right font-mono">₹{item.price}</td>
                                <td className="p-2 text-right font-mono">₹{item.total}</td>
                                <td className="p-2 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveOcrItem(idx)}
                                    className="text-red-500 hover:text-red-700"
                                  >
                                    ✕
                                  </button>
                                </td>
                              </tr>
                            ))}

                            {/* Item Inputs Row */}
                            <tr className="bg-white dark:bg-slate-900">
                              <td className="p-1">
                                <input
                                  type="text"
                                  placeholder="Select or enter item..."
                                  value={tempItemName}
                                  onChange={e => setTempItemName(e.target.value)}
                                  className="erp-input w-full p-1"
                                />
                              </td>
                              <td className="p-1 text-right">
                                <input
                                  type="number"
                                  value={tempItemQty}
                                  onChange={e => setTempItemQty(Number(e.target.value))}
                                  className="erp-input w-14 p-1 text-center font-mono"
                                />
                              </td>
                              <td className="p-1 text-right">
                                <input
                                  type="number"
                                  value={tempItemRate}
                                  onChange={e => setTempItemRate(Number(e.target.value))}
                                  className="erp-input w-16 p-1 text-right font-mono"
                                />
                              </td>
                              <td className="p-1 text-right font-mono">
                                ₹{tempItemQty * tempItemRate}
                              </td>
                              <td className="p-1 text-center">
                                <button
                                  type="button"
                                  onClick={handleAddOcrItem}
                                  className="p-1 px-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded font-bold"
                                >
                                  Add
                                </button>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Calculations summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 border-t pt-3 font-mono">
                    <div>
                      <label className="font-bold text-slate-500 block mb-1">Sub Total</label>
                      <input
                        type="number"
                        value={ocrTotal - ocrGst + ocrDiscount}
                        disabled
                        className="erp-input w-full font-bold font-mono text-slate-500 bg-slate-100 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-500 block mb-1">GST (₹)</label>
                      <input
                        type="number"
                        value={ocrGst}
                        onChange={e => {
                          const val = Number(e.target.value);
                          setOcrGst(val);
                          setOcrTotal(ocrTotal - ocrGst + val);
                        }}
                        className="erp-input w-full font-mono"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-500 block mb-1">Discount (₹)</label>
                      <input
                        type="number"
                        value={ocrDiscount}
                        onChange={e => {
                          const val = Number(e.target.value);
                          setOcrDiscount(val);
                          setOcrTotal(ocrTotal + ocrDiscount - val);
                        }}
                        className="erp-input w-full font-mono"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-500 block mb-1">Amount Paid *</label>
                      <input
                        type="number"
                        value={ocrPaid}
                        onChange={e => setOcrPaid(Number(e.target.value))}
                        className="erp-input w-full font-mono text-emerald-600 font-bold"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-105 dark:bg-slate-800 border flex justify-between items-center font-mono">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold">Total Bill (tax inclusive)</span>
                      <input
                        type="number"
                        value={ocrTotal}
                        onChange={e => setOcrTotal(Number(e.target.value))}
                        className="bg-transparent text-lg font-black text-slate-900 dark:text-white focus:outline-none w-28"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block text-right">Outstanding balance</span>
                      <p className="text-lg font-black text-rose-500 text-right">₹{(ocrTotal - ocrPaid).toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2.5 pt-3 border-t">
                    <button
                      type="button"
                      onClick={() => { setShowOcrForm(false); setCustomOcrCompany(''); }}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 rounded-xl font-bold"
                    >
                      Reset Form
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-extrabold rounded-xl shadow-md"
                    >
                      Save & Sync Ledger Balances
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400 border border-dashed rounded-xl bg-slate-50/20">
                  <FileText className="w-12 h-12 text-slate-300 mb-3" />
                  <h4 className="font-extrabold text-[13px] text-slate-700 dark:text-slate-300">Verification Pending</h4>
                  <p className="text-xs text-slate-400 mt-1 max-w-[280px] font-bold leading-normal">Upload or snap a receipt document and click "Analyze Bill" to run OCR parser extraction.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB: GALLERY */}
      {activeSubTab === 'gallery' && (
        <div className="space-y-6">
          {/* Filters Bar */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col md:flex-row gap-3 justify-between items-center shadow-sm">
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by Name, Invoice #, Company, Amount..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="bg-transparent text-xs text-slate-800 dark:text-slate-100 focus:outline-none w-full font-bold"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto text-[11px] font-bold">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 uppercase tracking-wider text-[9.5px]">Type:</span>
                <select
                  value={filterType}
                  onChange={e => setFilterType(e.target.value)}
                  className="erp-input py-1"
                >
                  <option value="all">All Bills</option>
                  <option value="vendor">Vendor Bills</option>
                  <option value="customer">Customer Bills</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 uppercase tracking-wider text-[9.5px]">Status:</span>
                <select
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                  className="erp-input py-1"
                >
                  <option value="all">All Statuses</option>
                  <option value="Paid">Fully Paid</option>
                  <option value="Pending">Unpaid (Pending)</option>
                  <option value="Partial">Partial Dues</option>
                  <option value="Overdue">Overdue Invoices</option>
                </select>
              </div>
            </div>
          </div>

          {/* Gallery Grid */}
          {filteredBills.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredBills.map(bill => {
                const isOverdue = bill.status !== 'Paid' && (bill.dueDate || bill.collectionDate) < todayStr;
                return (
                  <div
                    key={bill.id}
                    className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 group hover:border-brand-500/60 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                  >
                    {/* Thumbnail View */}
                    <div className="relative aspect-[4/3] bg-slate-950 flex items-center justify-center overflow-hidden cursor-pointer">
                      <img
                        src={bill.image}
                        alt="Invoice doc preview"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute top-2 left-2 flex gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase shadow-sm ${bill.type === 'vendor' ? 'bg-amber-500 text-white' : 'bg-blue-500 text-white'}`}>
                          {bill.type === 'vendor' ? 'Vendor' : 'Customer'}
                        </span>
                      </div>
                      <div className="absolute top-2 right-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold shadow-sm ${
                          bill.status === 'Paid'
                            ? 'bg-emerald-500 text-white'
                            : isOverdue
                            ? 'bg-red-500 text-white animate-pulse'
                            : 'bg-amber-500 text-white'
                        }`}>
                          {bill.status === 'Paid' ? 'Paid' : isOverdue ? 'Overdue' : bill.status}
                        </span>
                      </div>
                      {/* Hover Overlay */}
                      <div
                        onClick={() => handleOpenDetails(bill)}
                        className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all"
                      >
                        <span className="px-3.5 py-1.5 rounded-lg bg-white/95 text-slate-800 font-extrabold text-[11px] flex items-center gap-1 shadow-sm">
                          🔎 View Original
                        </span>
                      </div>
                    </div>

                    {/* Metadata Card Footer */}
                    <div className="p-3.5 space-y-2 font-bold">
                      <div className="flex justify-between items-start gap-1">
                        <h4 className="font-extrabold text-[12px] truncate text-slate-800 dark:text-white">{bill.partyName}</h4>
                        {bill.company && (
                          <span className="px-1 text-[8px] bg-slate-100 dark:bg-slate-850 rounded uppercase shrink-0">{bill.company}</span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 font-mono truncate">
                        # {bill.invoiceNumber || bill.billNumber}
                      </p>

                      <div className="flex justify-between items-center text-[10px] text-slate-400 border-b border-dashed pb-1.5">
                        <span>📅 Bill: {bill.invoiceDate || bill.billDate}</span>
                        <span>🗓️ Upload: {bill.uploadDate}</span>
                      </div>

                      <div className="flex justify-between items-center font-mono pt-1">
                        <div>
                          <span className="text-[8.5px] uppercase font-bold text-slate-400 block">Total Bill</span>
                          <span className="font-black text-slate-900 dark:text-slate-100 text-[12.5px]">₹{bill.grandTotal}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[8.5px] uppercase font-bold text-slate-400 block">Outstanding</span>
                          <span className={`font-black text-[12.5px] ${bill.balanceAmount === 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                            ₹{bill.balanceAmount}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 text-slate-400 bg-white dark:bg-slate-900 rounded-xl border">
              ❌ No uploaded bills match your current search/filters.
            </div>
          )}
        </div>
      )}

      {/* SUB TAB: TIMELINE */}
      {activeSubTab === 'timeline' && (
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5 shadow-sm">
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">⏳</span>
              <div>
                <h3 className="font-extrabold text-slate-800 dark:text-white text-base">Ledger & Bill Flow Timeline</h3>
                <p className="text-xs text-slate-400">View chronological billing and payment milestones for suppliers and credit customers.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 flex gap-2">
              <button
                onClick={() => { setTimelineType('vendor'); setTimelinePartyId(''); }}
                className={`flex-1 py-1.5 rounded-lg border font-bold text-center ${timelineType === 'vendor' ? 'bg-amber-100 border-amber-300 text-amber-800 font-black' : 'bg-slate-50'}`}
              >
                🚚 Vendor / Supplier
              </button>
              <button
                onClick={() => { setTimelineType('customer'); setTimelinePartyId(''); }}
                className={`flex-1 py-1.5 rounded-lg border font-bold text-center ${timelineType === 'customer' ? 'bg-blue-100 border-blue-300 text-blue-800 font-black' : 'bg-slate-50'}`}
              >
                👤 Credit Customer
              </button>
            </div>

            <div className="flex-1">
              <select
                value={timelinePartyId}
                onChange={e => setTimelinePartyId(e.target.value)}
                className="erp-input w-full py-1.5"
              >
                <option value="">-- Choose Party / Ledgers --</option>
                {timelineType === 'vendor' 
                  ? vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)
                  : customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)
                }
              </select>
            </div>
          </div>

          {timelinePartyId ? (
            <div className="relative border-l-2 border-brand-500/20 pl-6 space-y-6 pt-2 ml-4">
              {partyTimelineList.length > 0 ? (
                partyTimelineList.map((node, idx) => (
                  <div key={idx} className="relative group">
                    <div className={`absolute -left-[31px] w-4.5 h-4.5 rounded-full border-4 border-white dark:border-slate-900 flex items-center justify-center shrink-0 ${
                      node.type === 'purchase' 
                        ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]'
                        : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                    }`}></div>

                    <div className="p-3 bg-slate-50 dark:bg-slate-950/20 hover:bg-slate-100/50 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                      <div className="space-y-0.5 font-bold">
                        <span className="font-mono text-[10px] text-slate-400 block">{node.date}</span>
                        <h4 className="font-extrabold text-[12px] text-slate-800 dark:text-white flex items-center gap-1">
                          {node.title}
                        </h4>
                        <p className="text-[10px] text-slate-400">{node.subtitle}</p>
                      </div>

                      <div className="sm:text-right">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block font-bold">{node.badge}</span>
                        <span className={`text-base font-mono font-black ${node.type === 'purchase' ? 'text-amber-600' : 'text-emerald-600'}`}>
                          ₹{node.amount.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-slate-400 py-4 italic font-bold">No uploaded bills or payment matches in timeline archives.</div>
              )}

              {/* Status footer representation */}
              <div className="relative group pl-1">
                <div className="absolute -left-[30px] w-4 h-4 rounded-full bg-emerald-600 border border-white dark:border-slate-900 flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 text-white" />
                </div>
                <div className="p-3 bg-emerald-50/40 dark:bg-emerald-950/10 rounded-xl border border-emerald-500/20 font-black text-[11px] text-emerald-850 dark:text-emerald-400">
                  Current Statement Balance Outstanding: ₹{
                    timelineType === 'vendor'
                      ? (vendors.find(v => v.id === timelinePartyId)?.outstandingBalance || 0).toLocaleString()
                      : (customers.find(c => c.id === timelinePartyId)?.pendingAmount || 0).toLocaleString()
                  }
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-slate-400 bg-slate-50 dark:bg-slate-950/20 rounded-xl border border-dashed">
              ⏳ Select a Vendor or Customer ledger from dropdown above to map their transaction timeline flows.
            </div>
          )}
        </div>
      )}

      {/* MODAL: MARK AS PAID / COLLECTED ENTRY */}
      {showPaymentModal && selectedTaskBill && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-5 rounded-lg border shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
                <span>🔄</span> 
                {activeTaskType === 'vendor' ? 'Record Vendor Due Payment' : 'Record Customer credit payment'}
              </h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={submitPaymentTask} className="space-y-3.5">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/40 border text-[11px] space-y-1 font-bold">
                <p><strong>Party / Ledger:</strong> {selectedTaskBill.partyName}</p>
                <p><strong>Invoice/Bill No:</strong> {selectedTaskBill.invoiceNumber || selectedTaskBill.billNumber}</p>
                <p className="text-red-500"><strong>Outstanding Balance:</strong> ₹{selectedTaskBill.balanceAmount}</p>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Payment Amount (₹) *</label>
                <input
                  type="number"
                  required
                  value={paymentAmount}
                  onChange={e => setPaymentAmount(e.target.value)}
                  className="erp-input w-full font-mono font-bold text-slate-900 dark:text-white"
                  max={selectedTaskBill.balanceAmount}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-bold">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Payment Mode *</label>
                  <select
                    value={paymentMode}
                    onChange={e => setPaymentMode(e.target.value)}
                    className="erp-input w-full"
                  >
                    <option value="UPI">UPI / GPay / Online</option>
                    <option value="Cash">Physical Cash</option>
                    <option value="Bank">Bank Net Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Transaction Ref / Cheque #</label>
                  <input
                    type="text"
                    value={paymentRef}
                    onChange={e => setPaymentRef(e.target.value)}
                    className="erp-input w-full font-mono"
                    placeholder="Ref or Txn ID"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 rounded font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 text-white rounded font-extrabold hover:bg-brand-700 shadow-md"
                >
                  Confirm & Update Ledgers
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COMPREHENSIVE BILL DETAILS MODAL (OVERHAULED LIGHTBOX) */}
      {selectedLightboxBill && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-4xl bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden flex flex-col md:flex-row h-[85vh] shadow-2xl">
            {/* Header controls for mobile */}
            <button
              onClick={() => { setSelectedLightboxBill(null); setIsEditingDetails(false); }}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-white font-bold"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image Canvas Panel (Left 55% Width) */}
            <div className={`flex-1 bg-slate-950 flex items-center justify-center relative p-6 overflow-hidden ${isFullscreenImage ? 'w-full h-full absolute inset-0 z-40 bg-slate-950' : ''}`}>
              <div
                style={{
                  transform: `scale(${zoomScale}) rotate(${rotateAngle}deg)`,
                  transition: 'transform 0.15s ease-in-out'
                }}
                className="max-h-[90%] max-w-[90%] flex items-center justify-center"
              >
                <img
                  src={selectedLightboxBill.image}
                  alt="Lightbox preview source"
                  className="max-h-[60vh] max-w-full rounded border border-slate-800 shadow-lg object-contain bg-white"
                />
              </div>

              {/* Float Toolbar */}
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                <div className="bg-slate-800/90 backdrop-blur-md px-4 py-2 rounded-full border border-slate-700 flex items-center gap-4 text-white text-xs shadow-md">
                  <button
                    onClick={() => setZoomScale(prev => Math.max(0.5, prev - 0.25))}
                    title="Zoom Out"
                    className="p-1 hover:text-brand-400"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="font-mono font-black">{Math.round(zoomScale * 100)}%</span>
                  <button
                    onClick={() => setZoomScale(prev => Math.min(3, prev + 0.25))}
                    title="Zoom In"
                    className="p-1 hover:text-brand-400"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <div className="w-px h-4 bg-slate-700"></div>
                  <button
                    onClick={() => setRotateAngle(prev => (prev + 90) % 360)}
                    title="Rotate 90°"
                    className="p-1 hover:text-brand-400"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsFullscreenImage(!isFullscreenImage)}
                    title={isFullscreenImage ? "Exit Fullscreen" : "Fullscreen View"}
                    className="p-1 hover:text-brand-400"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                  <div className="w-px h-4 bg-slate-700"></div>
                  <a
                    href={selectedLightboxBill.image}
                    download={`Bill_${selectedLightboxBill.invoiceNumber || selectedLightboxBill.billNumber}.jpg`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Download original document"
                    className="p-1 hover:text-emerald-400 flex items-center gap-1 font-black"
                  >
                    <Download className="w-4 h-4" /> Save
                  </a>
                </div>
              </div>

              {isFullscreenImage && (
                <button
                  onClick={() => setIsFullscreenImage(false)}
                  className="absolute top-4 right-4 z-50 p-2 rounded-full bg-slate-800 text-white font-bold"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Sidebar Details Panel (Right 45% Width) */}
            <div className="w-full md:w-[380px] border-t md:border-t-0 md:border-l border-slate-800 p-5 bg-slate-900 text-slate-100 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div className="border-b border-slate-800 pb-3 flex justify-between items-start">
                  <div>
                    <span className={`px-2 py-0.5 rounded text-[8.5px] font-extrabold uppercase ${selectedLightboxBill.type === 'vendor' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'}`}>
                      {selectedLightboxBill.type === 'vendor' ? 'Vendor Invoice' : 'Customer Slip'}
                    </span>
                    <h3 className="font-extrabold text-[14px] text-white pt-1">{selectedLightboxBill.partyName}</h3>
                    {selectedLightboxBill.company && (
                      <span className="text-[10px] text-indigo-400 font-extrabold block uppercase mt-0.5">🏢 Brand: {selectedLightboxBill.company}</span>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-black text-emerald-400 block">OCR Match: 91%</span>
                    <button
                      onClick={() => setIsEditingDetails(!isEditingDetails)}
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-[10px] font-extrabold flex items-center gap-1 mt-1 text-brand-400"
                    >
                      <Edit2 className="w-3 h-3" /> {isEditingDetails ? 'Cancel' : 'Edit Data'}
                    </button>
                  </div>
                </div>

                {isEditingDetails ? (
                  /* Editable Inputs */
                  <div className="space-y-3 text-[11px]">
                    <div>
                      <label className="text-slate-400 block mb-0.5">Party / Shop Name:</label>
                      <input
                        type="text"
                        value={editBillFields.partyName}
                        onChange={e => setEditBillFields({ ...editBillFields, partyName: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded p-2 focus:outline-none focus:border-brand-500 text-white font-bold"
                      />
                    </div>
                    {selectedLightboxBill.type === 'vendor' && (
                      <div>
                        <label className="text-slate-400 block mb-0.5">Company Brand:</label>
                        <input
                          type="text"
                          value={editBillFields.company}
                          onChange={e => setEditBillFields({ ...editBillFields, company: e.target.value })}
                          className="w-full bg-slate-800 border border-slate-700 rounded p-2 focus:outline-none focus:border-brand-500 text-white font-bold"
                        />
                      </div>
                    )}
                    <div>
                      <label className="text-slate-400 block mb-0.5">Invoice / Slip Number:</label>
                      <input
                        type="text"
                        value={editBillFields.invoiceNumber}
                        onChange={e => setEditBillFields({ ...editBillFields, invoiceNumber: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded p-2 focus:outline-none focus:border-brand-500 text-white font-mono font-bold"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-slate-400 block mb-0.5">Invoice Date:</label>
                        <input
                          type="date"
                          value={editBillFields.invoiceDate}
                          onChange={e => setEditBillFields({ ...editBillFields, invoiceDate: e.target.value })}
                          className="w-full bg-slate-800 border border-slate-700 rounded p-2 focus:outline-none focus:border-brand-500 text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-0.5">Due Date:</label>
                        <input
                          type="date"
                          value={editBillFields.dueDate}
                          onChange={e => setEditBillFields({ ...editBillFields, dueDate: e.target.value })}
                          className="w-full bg-slate-800 border border-slate-700 rounded p-2 focus:outline-none focus:border-brand-500 text-white font-mono"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="text-slate-400 block mb-0.5">Total Bill (₹):</label>
                        <input
                          type="number"
                          value={editBillFields.grandTotal}
                          onChange={e => setEditBillFields({ ...editBillFields, grandTotal: Number(e.target.value) })}
                          className="w-full bg-slate-800 border border-slate-700 rounded p-2 focus:outline-none focus:border-brand-500 text-white font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-0.5">Paid (₹):</label>
                        <input
                          type="number"
                          value={editBillFields.paidAmount}
                          onChange={e => setEditBillFields({ ...editBillFields, paidAmount: Number(e.target.value) })}
                          className="w-full bg-slate-800 border border-slate-700 rounded p-2 focus:outline-none focus:border-brand-500 text-white font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-0.5">Outstanding:</label>
                        <input
                          type="number"
                          disabled
                          value={Math.max(0, editBillFields.grandTotal - editBillFields.paidAmount)}
                          className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-rose-500 font-mono font-black cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Standard Read-only details display */
                  <div className="space-y-4">
                    <div className="space-y-2 text-[11px] font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Bill Number:</span>
                        <span className="font-bold text-white">{selectedLightboxBill.billNumber || selectedLightboxBill.invoiceNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Uploaded:</span>
                        <span className="text-white">{selectedLightboxBill.uploadDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Invoice Date:</span>
                        <span className="text-white">{selectedLightboxBill.invoiceDate || selectedLightboxBill.billDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Due Date:</span>
                        <span className="text-white">{selectedLightboxBill.dueDate || selectedLightboxBill.collectionDate}</span>
                      </div>
                    </div>

                    {selectedLightboxBill.items && selectedLightboxBill.items.length > 0 && (
                      <div className="space-y-1.5 border-t border-slate-800 pt-3">
                        <span className="text-[10.5px] font-bold text-slate-350 block">Extracted Items Catalog:</span>
                        <div className="space-y-1.5 max-h-[120px] overflow-y-auto">
                          {selectedLightboxBill.items.map((item, idx) => (
                            <div key={idx} className="p-2 rounded bg-slate-955/50 text-[10px] flex justify-between font-mono border border-slate-850">
                              <span className="truncate max-w-[150px] font-bold text-slate-305">{item.productName}</span>
                              <span className="text-slate-400">{item.qty} x ₹{item.price}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* TRANSACTION HISTORY LEDGERS */}
                    <div className="space-y-2 border-t border-slate-800 pt-3 text-[10.5px]">
                      <span className="font-extrabold text-slate-300 flex items-center gap-1">
                        <Activity className="w-3.5 h-3.5 text-indigo-400" /> Transaction Audit History
                      </span>
                      <div className="p-2.5 rounded bg-slate-950/60 border border-slate-850 space-y-1.5 leading-relaxed text-slate-400">
                        <p>🔹 <strong>Linked Purchase:</strong> invoice reference matches ledger record `#${selectedLightboxBill.invoiceNumber || selectedLightboxBill.billNumber}`.</p>
                        <p>🔹 <strong>Linked Vendor Dues:</strong> {selectedLightboxBill.partyName} (Current total outstanding is ₹{(vendors.find(v => v.id === selectedLightboxBill.partyId || v._id === selectedLightboxBill.partyId)?.outstandingBalance || 0).toLocaleString()}).</p>
                        <p>🔹 <strong>Payment History:</strong> ₹{selectedLightboxBill.paidAmount} recorded on {selectedLightboxBill.invoiceDate || selectedLightboxBill.billDate}. Outstanding balance remains ₹{selectedLightboxBill.balanceAmount}.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-3 font-mono">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Grand Total:</span>
                  <span className="text-white font-extrabold">₹{isEditingDetails ? editBillFields.grandTotal : selectedLightboxBill.grandTotal}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Paid Amount:</span>
                  <span className="text-emerald-400 font-extrabold">₹{isEditingDetails ? editBillFields.paidAmount : selectedLightboxBill.paidAmount}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Remaining Balance:</span>
                  <span className="text-red-500 font-black text-sm">
                    ₹{isEditingDetails ? Math.max(0, editBillFields.grandTotal - editBillFields.paidAmount) : selectedLightboxBill.balanceAmount}
                  </span>
                </div>
                
                {isEditingDetails ? (
                  <button
                    type="button"
                    onClick={handleSaveChangesBillDetails}
                    className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-black text-xs flex items-center justify-center gap-1 shadow-md shadow-brand-600/10"
                  >
                    <Save className="w-4 h-4" /> Save Extracted Values
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => { setSelectedLightboxBill(null); }}
                    className="w-full py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded-xl font-bold text-xs"
                  >
                    Close Bill Vault
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden elements for Canvas rendering */}
      <canvas ref={canvasRef} className="hidden"></canvas>
    </div>
  );
};
