import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import AppLayout from './components/Layout/AppLayout';

import Dashboard from './pages/Dashboard';
import CustomerList from './pages/Customers/CustomerList';
import InvoiceList from './pages/Invoices/InvoiceList';
import InvoiceForm from './pages/Invoices/InvoiceForm';
import InvoiceDetail from './pages/Invoices/InvoiceDetail';
import QuoteList from './pages/Quotes/QuoteList';
import QuoteForm from './pages/Quotes/QuoteForm';
import QuoteDetail from './pages/Quotes/QuoteDetail';
import PaymentList from './pages/Payments/PaymentList';
import ProductList from './pages/Products/ProductList';
import ExpenseList from './pages/Expenses/ExpenseList';
import TaxList from './pages/Taxes/TaxList';
import PaymentModeList from './pages/PaymentModes/PaymentModeList';
import SettingsPage from './pages/Settings/SettingsPage';
import About from './pages/About';
import Login from './pages/Login';
import NotFound from './pages/NotFound';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        Loading Apex ERP...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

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
      <AuthProvider>
        <AppProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Route */}
              <Route path="/login" element={<Login />} />

              {/* Protected App Routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Dashboard />} />
                
                {/* Customers */}
                <Route path="customer" element={<CustomerList />} />

                {/* Invoices */}
                <Route path="invoice" element={<InvoiceList />} />
                <Route path="invoice/create" element={<InvoiceForm />} />
                <Route path="invoice/update/:id" element={<InvoiceForm />} />
                <Route path="invoice/read/:id" element={<InvoiceDetail />} />

                {/* Quotes */}
                <Route path="quote" element={<QuoteList />} />
                <Route path="quote/create" element={<QuoteForm />} />
                <Route path="quote/update/:id" element={<QuoteForm />} />
                <Route path="quote/read/:id" element={<QuoteDetail />} />

                {/* Payments */}
                <Route path="payment" element={<PaymentList />} />

                {/* Products & Services */}
                <Route path="product" element={<ProductList />} />

                {/* Expenses */}
                <Route path="expense" element={<ExpenseList />} />

                {/* Taxes & Payment Modes */}
                <Route path="taxes" element={<TaxList />} />
                <Route path="payment-mode" element={<PaymentModeList />} />

                {/* Settings & About */}
                <Route path="settings" element={<SettingsPage />} />
                <Route path="about" element={<About />} />

                {/* Fallback */}
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AppProvider>
      </AuthProvider>
    </ConfigProvider>
  );
}

