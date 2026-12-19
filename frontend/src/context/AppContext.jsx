import React, { createContext, useContext, useState, useEffect } from 'react';
import { request } from '../api/axiosClient';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [settings, setSettings] = useState({
    company_name: 'Apex Global Enterprises',
    company_email: 'contact@apexglobal.io',
    company_phone: '+1 (555) 789-2468',
    company_address: '742 Innovation Way, Suite 400, San Francisco, CA 94107',
    currency_symbol: '$',
    currency_code: 'USD',
    currency_position: 'before',
    decimal_separator: '.',
    thousand_separator: ',',
    tax_rate: 10,
    invoice_prefix: 'INV-2026-',
    quote_prefix: 'QT-2026-',
  });

  const [isNavMenuClose, setIsNavMenuClose] = useState(false);

  const fetchSettings = async () => {
    try {
      const res = await request.listSettings();
      if (res.success && Array.isArray(res.result)) {
        const mapped = {};
        res.result.forEach((item) => {
          if (item.settingKey) {
            mapped[item.settingKey] = item.settingValue;
          }
        });
        setSettings((prev) => ({ ...prev, ...mapped }));
      }
    } catch (e) {
      console.warn('Could not fetch remote settings, using defaults');
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const moneyFormatter = ({ amount = 0, currency_code }) => {
    const symbol = settings.currency_symbol || '$';
    const num = Number(amount) || 0;
    const formattedNum = num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    if (settings.currency_position === 'after') {
      return `${formattedNum} ${symbol}`;
    }
    return `${symbol}${formattedNum}`;
  };

  const moneyFormatSettings = {
    currency_symbol: settings.currency_symbol || '$',
    currency_code: settings.currency_code || 'USD',
    currency_position: settings.currency_position || 'before',
  };

  const toggleNavMenu = () => setIsNavMenuClose((prev) => !prev);

  return (
    <AppContext.Provider
      value={{
        settings,
        setSettings,
        moneyFormatter,
        moneyFormatSettings,
        refreshSettings: fetchSettings,
        isNavMenuClose,
        toggleNavMenu,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}

export function useMoney() {
  const { moneyFormatter, moneyFormatSettings } = useAppContext();
  return { moneyFormatter, money_format_settings: moneyFormatSettings };
}

export function useLanguage() {
  // Human readable translations mapping
  const dict = {
    dashboard: 'Dashboard',
    customers: 'Customers',
    invoices: 'Invoices',
    quote: 'Quotes',
    payments: 'Payments',
    products: 'Products & Services',
    expenses: 'Expenses',
    taxes: 'Taxes',
    payments_mode: 'Payment Modes',
    settings: 'Settings',
    about: 'About Apex ERP',
    'Recent Invoices': 'Recent Invoices',
    'Recent Quotes': 'Recent Quotes',
    'This month': 'This month',
    paid: 'Paid Payments',
    Unpaid: 'Unpaid / Due',
    Client: 'Client',
    Total: 'Total',
    Status: 'Status',
    number: 'Number',
  };

  return (key) => dict[key] || key;
}

