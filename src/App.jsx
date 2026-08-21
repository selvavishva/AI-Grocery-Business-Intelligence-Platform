import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/layout/Layout';

// Pages
import { Dashboard } from './pages/Dashboard';
import { POSBilling } from './pages/POSBilling';
import { Inventory } from './pages/Inventory';
import { Purchases } from './pages/Purchases';
import { Sales } from './pages/Sales';
import { Customers } from './pages/Customers';
import { Vendors } from './pages/Vendors';
import { Payments } from './pages/Payments';
import { Expenses } from './pages/Expenses';
import { Accounting } from './pages/Accounting';
import { Reports } from './pages/Reports';
import { AIAssistant } from './pages/AIAssistant';
import { AuditLogs } from './pages/AuditLogs';
import { Settings } from './pages/Settings';
import { BillsDue } from './pages/BillsDue';
import { DemandPrediction } from './pages/DemandPrediction';

export default function App() {
  return (
    <StoreProvider>
      <AuthProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/pos" element={<POSBilling />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/purchases" element={<Purchases />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/vendors" element={<Vendors />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/expenses" element={<Expenses />} />
              <Route path="/accounting" element={<Accounting />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/ai-assistant" element={<AIAssistant />} />
              <Route path="/audit-logs" element={<AuditLogs />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/bills-due" element={<BillsDue />} />
              <Route path="/demand-prediction" element={<DemandPrediction />} />
            </Routes>
          </Layout>
        </Router>
      </AuthProvider>
    </StoreProvider>
  );
}
