import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { AppProvider } from './context/AppContext';
import AppLayout from './components/Layout/AppLayout';

import Dashboard from './pages/Dashboard';
import CustomerList from './pages/Customers/CustomerList';
import LeadsList from './pages/Leads/LeadsList';
import SalesList from './pages/Sales/SalesList';
import InvoiceList from './pages/Invoices/InvoiceList';
import InvoiceForm from './pages/Invoices/InvoiceForm';
import InvoiceDetail from './pages/Invoices/InvoiceDetail';
import QuoteList from './pages/Quotes/QuoteList';
import QuoteForm from './pages/Quotes/QuoteForm';
import QuoteDetail from './pages/Quotes/QuoteDetail';
import PaymentList from './pages/Payments/PaymentList';
import ProductList from './pages/Products/ProductList';
import InventoryList from './pages/Inventory/InventoryList';
import EmployeeList from './pages/Employees/EmployeeList';
import ExpenseList from './pages/Expenses/ExpenseList';
import ReportsPage from './pages/Reports/ReportsPage';
import TaxList from './pages/Taxes/TaxList';
import PaymentModeList from './pages/PaymentModes/PaymentModeList';
import SettingsPage from './pages/Settings/SettingsPage';
import About from './pages/About';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          borderRadius: 8,
          fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
          colorLink: '#4f46e5',
        },
      }}
    >
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* Opens directly to the main dashboard without authentication */}
            <Route path="/" element={<AppLayout />}>
              <Route index element={<Dashboard />} />

              {/* Redirect legacy auth URLs cleanly to dashboard */}
              <Route path="login" element={<Navigate to="/" replace />} />
              <Route path="signup" element={<Navigate to="/" replace />} />

              {/* CRM */}
              <Route path="customer" element={<CustomerList />} />
              <Route path="leads" element={<LeadsList />} />

              {/* Sales & Billing */}
              <Route path="sales" element={<SalesList />} />
              <Route path="invoice" element={<InvoiceList />} />
              <Route path="invoice/create" element={<InvoiceForm />} />
              <Route path="invoice/update/:id" element={<InvoiceForm />} />
              <Route path="invoice/read/:id" element={<InvoiceDetail />} />

              <Route path="quote" element={<QuoteList />} />
              <Route path="quote/create" element={<QuoteForm />} />
              <Route path="quote/update/:id" element={<QuoteForm />} />
              <Route path="quote/read/:id" element={<QuoteDetail />} />

              <Route path="payment" element={<PaymentList />} />

              {/* Catalog, Inventory & HR */}
              <Route path="product" element={<ProductList />} />
              <Route path="inventory" element={<InventoryList />} />
              <Route path="employees" element={<EmployeeList />} />

              {/* Finance & Reports */}
              <Route path="expense" element={<ExpenseList />} />
              <Route path="reports" element={<ReportsPage />} />

              {/* Configuration */}
              <Route path="taxes" element={<TaxList />} />
              <Route path="payment-mode" element={<PaymentModeList />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="about" element={<About />} />

              {/* Fallback */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ConfigProvider>
  );
}
