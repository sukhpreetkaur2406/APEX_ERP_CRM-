import { createInitialDemoState } from '../data/demoSeed';

const STORAGE_KEY = 'apex_erp_crm_demo_v2';

const ENTITY_COLLECTION_MAP = {
  client: 'clients',
  lead: 'leads',
  order: 'orders',
  product: 'products',
  inventoryLog: 'inventoryLogs',
  employee: 'employees',
  invoice: 'invoices',
  quote: 'quotes',
  payment: 'payments',
  expense: 'expenses',
  tax: 'taxes',
  'payment-mode': 'paymentModes',
  setting: 'settings',
  activity: 'activities',
};

let memoryFallback = null;

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const defaults = createInitialDemoState();
      // Merge missing top-level collections gracefully if schema grows
      return { ...defaults, ...parsed };
    }
  } catch (e) {
    if (memoryFallback) return memoryFallback;
  }
  const fresh = createInitialDemoState();
  saveState(fresh);
  return fresh;
}

function saveState(state) {
  memoryFallback = state;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // Fallback to in-memory copy if storage is disabled/full
  }
}

function getCollectionKey(entity) {
  return ENTITY_COLLECTION_MAP[entity] || entity;
}

function genId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function logActivity(state, type, title, description) {
  state.activities = [
    {
      id: genId('act'),
      type,
      title,
      description,
      timestamp: new Date().toISOString(),
    },
    ...(state.activities || []),
  ].slice(0, 30);
}

function computeLineItems(items = [], taxRate = 10, discount = 0, prefix = 'item') {
  const processedItems = items.map((item, idx) => {
    const quantity = Number(item.quantity) || 1;
    const price = Number(item.price) || 0;
    return {
      id: item.id || `${prefix}-${Date.now()}-${idx}`,
      name: item.name || 'Service Item',
      description: item.description || '',
      quantity,
      price,
      total: quantity * price,
    };
  });
  const subtotal = processedItems.reduce((sum, it) => sum + it.total, 0);
  const taxTotal = Math.round(((subtotal * Number(taxRate || 0)) / 100) * 100) / 100;
  const total = Math.max(0, subtotal + taxTotal - Number(discount || 0));
  return { processedItems, subtotal, taxTotal, total };
}

function getSettingValue(state, key, fallback) {
  const found = (state.settings || []).find((s) => s.settingKey === key);
  return found ? found.settingValue : fallback;
}

function populateClientInfo(records, clients) {
  return records.map((rec) => {
    const cl = clients.find((c) => c.id === rec.client || c._id === rec.client);
    return {
      ...rec,
      clientName: rec.clientName || (cl ? cl.name : 'Unknown Client'),
      clientEmail: rec.clientEmail || (cl ? cl.email : ''),
    };
  });
}

function buildMonthlyChartData(state) {
  const invoiceTotal = state.invoices.reduce((sum, i) => sum + (Number(i.total) || 0), 0);
  const paymentTotal = state.payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const expenseTotal = state.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const orderTotal = state.orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  return [
    { month: 'Jul', invoiced: 19400, collected: 17200, orders: 14800, expenses: 4900 },
    { month: 'Aug', invoiced: 23800, collected: 21500, orders: 18200, expenses: 5300 },
    { month: 'Sep', invoiced: 26900, collected: 24100, orders: 21400, expenses: 5800 },
    { month: 'Oct', invoiced: 29400, collected: 26800, orders: 23900, expenses: 6100 },
    { month: 'Nov', invoiced: 31200, collected: 28900, orders: 25600, expenses: 5700 },
    {
      month: 'Dec',
      invoiced: Math.round(invoiceTotal),
      collected: Math.round(paymentTotal),
      orders: Math.round(orderTotal),
      expenses: Math.round(expenseTotal),
    },
  ];
}

export const demoStore = {
  // Reset back to default seed data
  reset() {
    const fresh = createInitialDemoState();
    saveState(fresh);
    return {
      success: true,
      result: fresh,
      message: 'Demo workspace reset to default sample data.',
    };
  },

  exportData() {
    return loadState();
  },

  // Profile (demo user, no authentication)
  getProfile() {
    const state = loadState();
    return { success: true, result: state.profile };
  },

  updateProfile(updates) {
    const state = loadState();
    state.profile = { ...state.profile, ...updates };
    logActivity(state, 'settings', 'Workspace profile updated', `Profile updated for ${state.profile.name}`);
    saveState(state);
    return {
      success: true,
      result: state.profile,
      message: 'Demo profile updated successfully!',
    };
  },

  // Settings
  listSettings() {
    const state = loadState();
    return { success: true, result: state.settings };
  },

  updateSettings(updates) {
    const state = loadState();
    Object.entries(updates).forEach(([key, value]) => {
      const idx = state.settings.findIndex((s) => s.settingKey === key);
      if (idx >= 0) {
        state.settings[idx] = { ...state.settings[idx], settingValue: value };
      } else {
        state.settings.push({
          settingCategory: 'custom',
          settingKey: key,
          settingValue: value,
        });
      }
    });
    logActivity(state, 'settings', 'System settings updated', 'Company or currency preferences were saved');
    saveState(state);
    return {
      success: true,
      result: state.settings,
      message: 'Settings saved to local demo storage!',
    };
  },

  // Dashboard consolidated analytics
  dashboardSummary() {
    const state = loadState();
    const { invoices, quotes, payments, clients, expenses, employees, orders, leads, products, activities } = state;

    const invoiceTotal = invoices.reduce((sum, inv) => sum + (Number(inv.total) || 0), 0);
    const invoicePaidTotal = invoices.reduce((sum, inv) => sum + (Number(inv.paid) || 0), 0);
    const invoiceUnpaidTotal = invoices.reduce((sum, inv) => sum + (Number(inv.balance) || 0), 0);
    const quoteTotal = quotes.reduce((sum, q) => sum + (Number(q.total) || 0), 0);
    const paymentTotal = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const expenseTotal = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const orderTotal = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const totalRevenue = paymentTotal + orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    const invStatuses = ['draft', 'sent', 'partially_paid', 'paid', 'overdue'];
    const invoicePerformance = invStatuses.map((st) => {
      const count = invoices.filter((i) => (i.status || '').toLowerCase() === st).length;
      return {
        status: st.replace('_', ' ').toUpperCase(),
        rawStatus: st,
        count,
        percentage: invoices.length > 0 ? Math.round((count / invoices.length) * 100) : 0,
      };
    });

    const quoteStatuses = ['draft', 'sent', 'accepted', 'declined'];
    const quotePerformance = quoteStatuses.map((st) => {
      const count = quotes.filter((q) => (q.status || '').toLowerCase() === st).length;
      return {
        status: st.toUpperCase(),
        rawStatus: st,
        count,
        percentage: quotes.length > 0 ? Math.round((count / quotes.length) * 100) : 0,
      };
    });

    const activeClients = clients.filter((c) => (c.status || '').toLowerCase() === 'active').length;
    const activeEmployees = employees.filter((e) => e.status === 'active').length;
    const lowStockCount = products.filter((p) => Number(p.stock) <= Number(p.reorderLevel || 0)).length;

    const recentInvoices = populateClientInfo(
      [...invoices].sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)).slice(0, 5),
      clients
    ).map((inv) => ({ ...inv, client: { name: inv.clientName } }));

    const recentQuotes = populateClientInfo(
      [...quotes].sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)).slice(0, 5),
      clients
    ).map((q) => ({ ...q, client: { name: q.clientName } }));

    const recentTransactions = [
      ...payments.map((p) => ({
        id: `tx-pay-${p.id}`,
        reference: p.number,
        party: p.clientName,
        type: 'Income',
        method: p.paymentMode,
        date: p.date,
        amount: Number(p.amount) || 0,
        status: 'completed',
      })),
      ...expenses.map((e) => ({
        id: `tx-exp-${e.id}`,
        reference: e.reference || e.id.toUpperCase(),
        party: e.title,
        type: 'Expense',
        method: e.paymentMode,
        date: e.date,
        amount: -(Number(e.amount) || 0),
        status: 'recorded',
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 6);

    return {
      success: true,
      result: {
        kpis: {
          totalRevenue,
          totalCustomers: clients.length,
          activeCustomers: activeClients,
          totalEmployees: employees.length,
          activeEmployees,
          totalOrders: orders.length,
          orderValue: orderTotal,
          openLeads: leads.filter((l) => !['converted', 'lost'].includes(l.stage)).length,
          lowStockCount,
        },
        invoices: {
          total: invoiceTotal,
          total_undue: invoiceUnpaidTotal,
          paid: invoicePaidTotal,
          count: invoices.length,
          performance: invoicePerformance,
        },
        quotes: {
          total: quoteTotal,
          count: quotes.length,
          performance: quotePerformance,
        },
        payments: {
          total: paymentTotal,
          count: payments.length,
        },
        clients: {
          active: activeClients,
          new: clients.length,
          total: clients.length,
          retentionRate: clients.length > 0 ? Math.round((activeClients / clients.length) * 100) : 0,
          topClients: clients.slice(0, 5),
        },
        expenses: {
          total: expenseTotal,
          netIncome: totalRevenue - expenseTotal,
        },
        recentInvoices,
        recentQuotes,
        recentTransactions,
        recentActivities: [...activities].slice(0, 6),
        chartData: buildMonthlyChartData(state),
      },
    };
  },

  summary(entity) {
    const dash = this.dashboardSummary().result;
    if (entity === 'invoice') return { success: true, result: dash.invoices };
    if (entity === 'quote') return { success: true, result: dash.quotes };
    if (entity === 'payment') return { success: true, result: dash.payments };
    if (entity === 'client') return { success: true, result: dash.clients };
    return { success: true, result: {} };
  },

  // Comprehensive Reports analytics
  reportsSummary() {
    const state = loadState();
    const { invoices, payments, expenses, orders, leads, products, employees } = state;

    const monthly = buildMonthlyChartData(state);
    const totalInvoiced = invoices.reduce((s, i) => s + (Number(i.total) || 0), 0);
    const totalCollected = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const totalExpenses = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    const totalOrdersValue = orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
    const inventoryValue = products.reduce(
      (s, p) => s + (Number(p.price) || 0) * (Number(p.stock) || 0),
      0
    );
    const annualPayroll = employees.reduce((s, e) => s + (Number(e.salary) || 0), 0);

    // Sales by channel
    const channelMap = {};
    orders.forEach((o) => {
      const ch = o.channel || 'Direct';
      channelMap[ch] = (channelMap[ch] || 0) + (Number(o.total) || 0);
    });
    const salesByChannel = Object.entries(channelMap).map(([name, value]) => ({ name, value }));

    // Expenses by category
    const expCatMap = {};
    expenses.forEach((e) => {
      const cat = e.category || 'General';
      expCatMap[cat] = (expCatMap[cat] || 0) + (Number(e.amount) || 0);
    });
    const expensesByCategory = Object.entries(expCatMap).map(([name, value]) => ({ name, value }));

    // Lead funnel
    const stageOrder = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'converted', 'lost'];
    const leadFunnel = stageOrder.map((stage) => {
      const matching = leads.filter((l) => l.stage === stage);
      return {
        stage: stage.charAt(0).toUpperCase() + stage.slice(1),
        count: matching.length,
        value: matching.reduce((s, l) => s + (Number(l.value) || 0), 0),
      };
    });

    // Headcount & payroll by department
    const deptMap = {};
    employees.forEach((e) => {
      const d = e.department || 'General';
      if (!deptMap[d]) deptMap[d] = { department: d, headcount: 0, payroll: 0 };
      deptMap[d].headcount += 1;
      deptMap[d].payroll += Number(e.salary) || 0;
    });
    const departmentStats = Object.values(deptMap);

    return {
      success: true,
      result: {
        totals: {
          totalInvoiced,
          totalCollected,
          totalExpenses,
          netProfit: totalCollected - totalExpenses,
          totalOrdersValue,
          inventoryValue,
          annualPayroll,
        },
        monthly,
        salesByChannel,
        expensesByCategory,
        leadFunnel,
        departmentStats,
        lowStockItems: products.filter((p) => Number(p.stock) <= Number(p.reorderLevel || 0)),
      },
    };
  },

  // Generic List with search & filtering
  list(entity, options = {}) {
    const state = loadState();
    const key = getCollectionKey(entity);
    let rows = [...(state[key] || [])];
    const { q = '', status, category, stage, department, paymentStatus, channel, type } = options;

    if (entity === 'invoice' || entity === 'quote' || entity === 'payment' || entity === 'order') {
      rows = populateClientInfo(rows, state.clients);
    }

    if (q && String(q).trim()) {
      const search = String(q).toLowerCase().trim();
      rows = rows.filter((item) =>
        Object.values(item).some((val) => {
          if (val === null || val === undefined) return false;
          if (typeof val === 'string' || typeof val === 'number') {
            return String(val).toLowerCase().includes(search);
          }
          return false;
        })
      );
    }

    if (status && status !== 'all') {
      rows = rows.filter((r) => String(r.status || '').toLowerCase() === String(status).toLowerCase());
    }
    if (category && category !== 'all') {
      rows = rows.filter((r) => String(r.category || '').toLowerCase() === String(category).toLowerCase());
    }
    if (stage && stage !== 'all') {
      rows = rows.filter((r) => String(r.stage || '').toLowerCase() === String(stage).toLowerCase());
    }
    if (department && department !== 'all') {
      rows = rows.filter((r) => String(r.department || '').toLowerCase() === String(department).toLowerCase());
    }
    if (paymentStatus && paymentStatus !== 'all') {
      rows = rows.filter(
        (r) => String(r.paymentStatus || '').toLowerCase() === String(paymentStatus).toLowerCase()
      );
    }
    if (channel && channel !== 'all') {
      rows = rows.filter((r) => String(r.channel || '').toLowerCase() === String(channel).toLowerCase());
    }
    if (type && type !== 'all') {
      rows = rows.filter((r) => String(r.type || '').toLowerCase() === String(type).toLowerCase());
    }

    if (['invoice', 'quote', 'payment', 'expense', 'order', 'inventoryLog'].includes(entity)) {
      rows.sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
    }

    return {
      success: true,
      result: rows,
      pagination: { page: 1, limit: rows.length || 10, count: rows.length },
    };
  },

  listAll(entity) {
    return this.list(entity);
  },

  read(entity, id) {
    const state = loadState();
    const key = getCollectionKey(entity);
    const record = (state[key] || []).find((r) => r.id === id || r._id === id);

    if (!record) {
      return { success: false, result: null, message: `${entity} not found` };
    }

    if (entity === 'client') {
      const invoices = state.invoices.filter((i) => i.client === id);
      const payments = state.payments.filter((p) => p.client === id);
      const orders = state.orders.filter((o) => o.client === id);
      return { success: true, result: { ...record, invoices, payments, orders } };
    }

    if (entity === 'invoice') {
      const clientDetails = state.clients.find((c) => c.id === record.client) || {};
      const payments = state.payments.filter((p) => p.invoice === id);
      return { success: true, result: { ...record, clientDetails, payments } };
    }

    if (entity === 'quote') {
      const clientDetails = state.clients.find((c) => c.id === record.client) || {};
      return { success: true, result: { ...record, clientDetails } };
    }

    return { success: true, result: record };
  },

  create(entity, data = {}) {
    const state = loadState();
    const now = new Date().toISOString();
    const today = now.split('T')[0];

    if (entity === 'invoice') {
      const clientDoc = state.clients.find((c) => c.id === data.client);
      const prefix = getSettingValue(state, 'invoice_prefix', 'INV-2026-');
      const { processedItems, subtotal, taxTotal, total } = computeLineItems(
        data.items || [],
        data.taxRate !== undefined ? data.taxRate : 10,
        data.discount || 0,
        'item'
      );
      const number = data.number || `${prefix}${String(state.invoices.length + 1).padStart(3, '0')}`;
      const status = data.status || 'sent';
      const paid = status === 'paid' ? total : 0;
      const newInv = {
        id: genId('inv'),
        number,
        client: data.client,
        clientName: clientDoc ? clientDoc.name : 'Client',
        date: data.date || today,
        dueDate: data.dueDate || today,
        currency: data.currency || getSettingValue(state, 'currency_code', 'USD'),
        taxRate: Number(data.taxRate !== undefined ? data.taxRate : 10),
        subtotal,
        taxTotal,
        discount: Number(data.discount || 0),
        total,
        paid,
        balance: Math.max(0, total - paid),
        status,
        notes: data.notes || '',
        terms: data.terms || '',
        items: processedItems,
        createdAt: now,
      };
      state.invoices.unshift(newInv);
      logActivity(state, 'invoice', `Invoice ${number} created`, `${newInv.clientName} — $${total.toFixed(2)}`);
      saveState(state);
      return { success: true, result: newInv, message: 'Invoice created successfully!' };
    }

    if (entity === 'quote') {
      const clientDoc = state.clients.find((c) => c.id === data.client);
      const prefix = getSettingValue(state, 'quote_prefix', 'QT-2026-');
      const { processedItems, subtotal, taxTotal, total } = computeLineItems(
        data.items || [],
        data.taxRate !== undefined ? data.taxRate : 10,
        data.discount || 0,
        'qitem'
      );
      const number = data.number || `${prefix}${String(state.quotes.length + 1).padStart(3, '0')}`;
      const newQuote = {
        id: genId('qt'),
        number,
        client: data.client,
        clientName: clientDoc ? clientDoc.name : 'Client',
        date: data.date || today,
        expiryDate: data.expiryDate || today,
        currency: data.currency || getSettingValue(state, 'currency_code', 'USD'),
        taxRate: Number(data.taxRate !== undefined ? data.taxRate : 10),
        subtotal,
        taxTotal,
        discount: Number(data.discount || 0),
        total,
        status: data.status || 'sent',
        notes: data.notes || '',
        terms: data.terms || '',
        items: processedItems,
        createdAt: now,
      };
      state.quotes.unshift(newQuote);
      logActivity(state, 'quote', `Quote ${number} created`, `${newQuote.clientName} — $${total.toFixed(2)}`);
      saveState(state);
      return { success: true, result: newQuote, message: 'Quote created successfully!' };
    }

    if (entity === 'payment') {
      const invoice = state.invoices.find((i) => i.id === data.invoice || i._id === data.invoice);
      if (!invoice) {
        return { success: false, message: 'Selected invoice not found.' };
      }
      const amount = Number(data.amount) || 0;
      const number = `PAY-2026-${String(state.payments.length + 1).padStart(3, '0')}`;
      const newPayment = {
        id: genId('pay'),
        number,
        invoice: invoice.id,
        invoiceNumber: invoice.number,
        client: invoice.client,
        clientName: invoice.clientName,
        amount,
        paymentMode: data.paymentMode || 'Bank Transfer (ACH / Wire)',
        date: data.date || today,
        reference: data.reference || '',
        notes: data.notes || '',
        createdAt: now,
      };
      state.payments.unshift(newPayment);

      const updatedPaid = (Number(invoice.paid) || 0) + amount;
      const updatedBalance = Math.max(0, Number(invoice.total) - updatedPaid);
      invoice.paid = updatedPaid;
      invoice.balance = updatedBalance;
      invoice.status = updatedBalance <= 0 ? 'paid' : 'partially_paid';

      logActivity(
        state,
        'payment',
        `Payment ${number} recorded`,
        `$${amount.toFixed(2)} received for ${invoice.number}`
      );
      saveState(state);
      return {
        success: true,
        result: newPayment,
        message: `Payment of $${amount} recorded! Invoice status is now ${invoice.status.replace('_', ' ')}.`,
      };
    }

    if (entity === 'order') {
      const clientDoc = state.clients.find((c) => c.id === data.client);
      const productDoc = state.products.find((p) => p.id === data.productId);
      const quantity = Number(data.quantity) || 1;
      const unitPrice = Number(data.unitPrice !== undefined ? data.unitPrice : productDoc?.price || 0);
      const total = quantity * unitPrice;
      const orderNumber = data.orderNumber || `ORD-2026-${101 + state.orders.length}`;
      const newOrder = {
        id: genId('ord'),
        orderNumber,
        client: data.client,
        clientName: clientDoc ? clientDoc.name : data.clientName || 'Customer',
        date: data.date || today,
        channel: data.channel || 'Direct Enterprise',
        status: data.status || 'pending',
        paymentStatus: data.paymentStatus || 'unpaid',
        productId: data.productId || null,
        productName: productDoc ? productDoc.name : data.productName || 'Custom Order Item',
        quantity,
        unitPrice,
        total,
        notes: data.notes || '',
        createdAt: now,
      };
      state.orders.unshift(newOrder);

      // Deduct stock if linked to a catalog product
      if (productDoc && data.deductStock !== false) {
        const previousStock = Number(productDoc.stock) || 0;
        const newStock = Math.max(0, previousStock - quantity);
        productDoc.stock = newStock;
        state.inventoryLogs.unshift({
          id: genId('log'),
          productId: productDoc.id,
          productName: productDoc.name,
          sku: productDoc.sku,
          type: 'sale',
          quantity: -quantity,
          previousStock,
          newStock,
          reference: orderNumber,
          date: newOrder.date,
          note: `Allocated to order for ${newOrder.clientName}`,
        });
      }

      logActivity(state, 'order', `Sales order ${orderNumber} created`, `${newOrder.clientName} — $${total.toFixed(2)}`);
      saveState(state);
      return { success: true, result: newOrder, message: `Order ${orderNumber} created!` };
    }

    if (entity === 'employee') {
      const empId = data.employeeId || `EMP-${1001 + state.employees.length}`;
      const newEmp = {
        id: genId('emp'),
        employeeId: empId,
        name: data.name,
        role: data.role || 'Team Member',
        department: data.department || 'Operations',
        email: data.email || '',
        phone: data.phone || '',
        salary: Number(data.salary) || 0,
        status: data.status || 'active',
        joinDate: data.joinDate || today,
        location: data.location || 'Remote',
        performance: Number(data.performance) || 85,
        createdAt: now,
      };
      state.employees.unshift(newEmp);
      logActivity(state, 'employee', `Employee ${newEmp.name} added`, `${newEmp.role} (${newEmp.department})`);
      saveState(state);
      return { success: true, result: newEmp, message: 'Employee added successfully!' };
    }

    if (entity === 'lead') {
      const newLead = {
        id: genId('lead'),
        name: data.name,
        company: data.company || data.name,
        email: data.email || '',
        phone: data.phone || '',
        source: data.source || 'Website',
        stage: data.stage || 'new',
        value: Number(data.value) || 0,
        owner: data.owner || 'Priya Sharma',
        nextFollowUp: data.nextFollowUp || today,
        notes: data.notes || '',
        createdAt: now,
      };
      state.leads.unshift(newLead);
      logActivity(state, 'lead', `New lead ${newLead.name} added`, `${newLead.company} — $${newLead.value.toLocaleString()}`);
      saveState(state);
      return { success: true, result: newLead, message: 'Lead added to pipeline!' };
    }

    if (entity === 'product') {
      const newProd = {
        id: genId('prod'),
        name: data.name,
        sku: data.sku || `SKU-${Date.now().toString().slice(-4)}`,
        category: data.category || 'General',
        price: Number(data.price) || 0,
        taxRate: Number(data.taxRate) || 0,
        stock: Number(data.stock !== undefined ? data.stock : 20),
        reorderLevel: Number(data.reorderLevel !== undefined ? data.reorderLevel : 10),
        warehouse: data.warehouse || 'Warehouse A - San Jose',
        supplier: data.supplier || 'Apex Internal',
        description: data.description || '',
        createdAt: now,
      };
      state.products.unshift(newProd);
      logActivity(state, 'inventory', `Catalog item ${newProd.name} added`, `SKU ${newProd.sku} (Stock: ${newProd.stock})`);
      saveState(state);
      return { success: true, result: newProd, message: 'Item added to catalog!' };
    }

    // Generic fallback (client, expense, tax, payment-mode)
    const key = getCollectionKey(entity);
    if (!state[key]) state[key] = [];
    const newRecord = {
      ...data,
      id: data.id || genId(entity.slice(0, 3)),
      createdAt: now,
    };
    state[key].unshift(newRecord);
    logActivity(
      state,
      entity,
      `New ${entity.replace('-', ' ')} added`,
      newRecord.name || newRecord.title || newRecord.taxName || 'Record created'
    );
    saveState(state);
    return { success: true, result: newRecord, message: `${entity} created successfully!` };
  },

  update(entity, id, updates = {}) {
    const state = loadState();
    const key = getCollectionKey(entity);
    const list = state[key] || [];
    const index = list.findIndex((r) => r.id === id || r._id === id);

    if (index === -1) {
      return { success: false, message: `${entity} not found` };
    }

    const current = list[index];

    if (entity === 'invoice') {
      const clientDoc = updates.client ? state.clients.find((c) => c.id === updates.client) : null;
      const taxRate = updates.taxRate !== undefined ? Number(updates.taxRate) : current.taxRate;
      const discount = updates.discount !== undefined ? Number(updates.discount) : current.discount;
      const { processedItems, subtotal, taxTotal, total } = updates.items
        ? computeLineItems(updates.items, taxRate, discount, 'item')
        : {
            processedItems: current.items,
            subtotal: current.subtotal,
            taxTotal: current.taxTotal,
            total: current.total,
          };
      const paid = Number(current.paid) || 0;
      const balance = Math.max(0, total - paid);
      let status = updates.status || current.status;
      if (balance <= 0 && total > 0) status = 'paid';
      else if (paid > 0 && balance > 0) status = 'partially_paid';

      list[index] = {
        ...current,
        ...updates,
        clientName: clientDoc ? clientDoc.name : current.clientName,
        taxRate,
        discount,
        items: processedItems,
        subtotal,
        taxTotal,
        total,
        paid,
        balance,
        status,
        updatedAt: new Date().toISOString(),
      };
    } else if (entity === 'quote') {
      const clientDoc = updates.client ? state.clients.find((c) => c.id === updates.client) : null;
      const taxRate = updates.taxRate !== undefined ? Number(updates.taxRate) : current.taxRate;
      const discount = updates.discount !== undefined ? Number(updates.discount) : current.discount;
      const { processedItems, subtotal, taxTotal, total } = updates.items
        ? computeLineItems(updates.items, taxRate, discount, 'qitem')
        : {
            processedItems: current.items,
            subtotal: current.subtotal,
            taxTotal: current.taxTotal,
            total: current.total,
          };

      list[index] = {
        ...current,
        ...updates,
        clientName: clientDoc ? clientDoc.name : current.clientName,
        taxRate,
        discount,
        items: processedItems,
        subtotal,
        taxTotal,
        total,
        updatedAt: new Date().toISOString(),
      };
    } else if (entity === 'order') {
      const clientDoc = updates.client ? state.clients.find((c) => c.id === updates.client) : null;
      const productDoc = updates.productId ? state.products.find((p) => p.id === updates.productId) : null;
      const quantity = updates.quantity !== undefined ? Number(updates.quantity) : current.quantity;
      const unitPrice = updates.unitPrice !== undefined ? Number(updates.unitPrice) : current.unitPrice;
      list[index] = {
        ...current,
        ...updates,
        clientName: clientDoc ? clientDoc.name : current.clientName,
        productName: productDoc ? productDoc.name : current.productName,
        quantity,
        unitPrice,
        total: quantity * unitPrice,
        updatedAt: new Date().toISOString(),
      };
    } else {
      list[index] = {
        ...current,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
    }

    logActivity(
      state,
      entity,
      `${entity.charAt(0).toUpperCase() + entity.slice(1)} updated`,
      list[index].number || list[index].orderNumber || list[index].name || list[index].title || id
    );
    saveState(state);
    return { success: true, result: list[index], message: `${entity} updated successfully!` };
  },

  delete(entity, id) {
    const state = loadState();
    const key = getCollectionKey(entity);
    const list = state[key] || [];
    const index = list.findIndex((r) => r.id === id || r._id === id);

    if (index === -1) {
      return { success: false, message: `${entity} not found` };
    }

    const [removed] = list.splice(index, 1);

    // Roll back invoice paid amount when deleting a payment
    if (entity === 'payment' && removed.invoice) {
      const invoice = state.invoices.find((i) => i.id === removed.invoice);
      if (invoice) {
        const updatedPaid = Math.max(0, (Number(invoice.paid) || 0) - (Number(removed.amount) || 0));
        const updatedBalance = Math.max(0, Number(invoice.total) - updatedPaid);
        invoice.paid = updatedPaid;
        invoice.balance = updatedBalance;
        invoice.status = updatedBalance <= 0 && invoice.total > 0 ? 'paid' : updatedPaid > 0 ? 'partially_paid' : 'sent';
      }
    }

    logActivity(
      state,
      entity,
      `${entity.charAt(0).toUpperCase() + entity.slice(1)} deleted`,
      removed.number || removed.orderNumber || removed.name || removed.title || id
    );
    saveState(state);
    return { success: true, result: removed, message: `${entity} deleted.` };
  },

  // Adjust product stock & record audit log
  adjustStock({ productId, type = 'restock', quantityChange, reference = '', note = '' }) {
    const state = loadState();
    const product = state.products.find((p) => p.id === productId);
    if (!product) {
      return { success: false, message: 'Product not found.' };
    }
    const previousStock = Number(product.stock) || 0;
    const delta = Number(quantityChange) || 0;
    const newStock = Math.max(0, previousStock + delta);
    product.stock = newStock;

    const logEntry = {
      id: genId('log'),
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      type,
      quantity: delta,
      previousStock,
      newStock,
      reference: reference || `ADJ-${Date.now().toString().slice(-4)}`,
      date: new Date().toISOString().split('T')[0],
      note: note || `Manual ${type} adjustment`,
    };
    state.inventoryLogs.unshift(logEntry);
    logActivity(
      state,
      'inventory',
      `Stock ${delta >= 0 ? 'added' : 'removed'} for ${product.sku}`,
      `${product.name}: ${previousStock} → ${newStock}`
    );
    saveState(state);
    return {
      success: true,
      result: { product, logEntry },
      message: `Inventory updated: ${product.name} stock is now ${newStock}.`,
    };
  },

  // 1-Click convert Quote -> Invoice
  convertQuote(id) {
    const state = loadState();
    const quote = state.quotes.find((q) => q.id === id || q._id === id);
    if (!quote) {
      return { success: false, message: 'Quote not found for conversion.' };
    }

    const prefix = getSettingValue(state, 'invoice_prefix', 'INV-2026-');
    const number = `${prefix}${String(state.invoices.length + 1).padStart(3, '0')}`;
    const today = new Date().toISOString().split('T')[0];
    const dueDate = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];

    const newInvoice = {
      id: genId('inv'),
      number,
      quoteId: quote.id,
      quoteNumber: quote.number,
      client: quote.client,
      clientName: quote.clientName,
      date: today,
      dueDate,
      currency: quote.currency || 'USD',
      taxRate: quote.taxRate || 10,
      subtotal: quote.subtotal,
      taxTotal: quote.taxTotal,
      discount: quote.discount || 0,
      total: quote.total,
      paid: 0,
      balance: quote.total,
      status: 'sent',
      notes: `Converted from Quote ${quote.number}. ${quote.notes || ''}`,
      terms: quote.terms || 'Payment due within 30 days.',
      items: (quote.items || []).map((it) => ({ ...it })),
      createdAt: new Date().toISOString(),
    };

    state.invoices.unshift(newInvoice);
    quote.status = 'accepted';
    logActivity(
      state,
      'invoice',
      `Quote ${quote.number} converted to ${number}`,
      `${quote.clientName} — $${quote.total.toFixed(2)}`
    );
    saveState(state);
    return {
      success: true,
      result: newInvoice,
      message: `Quote ${quote.number} successfully converted to Invoice ${number}!`,
    };
  },

  // 1-Click convert Lead -> Customer
  convertLead(id) {
    const state = loadState();
    const lead = state.leads.find((l) => l.id === id);
    if (!lead) {
      return { success: false, message: 'Lead not found.' };
    }
    const newClient = {
      id: genId('cli'),
      name: lead.name,
      company: lead.company || lead.name,
      email: lead.email || '',
      phone: lead.phone || '',
      address: '',
      city: '',
      country: 'United States',
      taxId: '',
      status: 'active',
      notes: `Converted from lead (${lead.source}). ${lead.notes || ''}`,
      createdAt: new Date().toISOString(),
    };
    state.clients.unshift(newClient);
    lead.stage = 'converted';
    logActivity(
      state,
      'client',
      `Lead ${lead.name} converted to Customer`,
      `${lead.company} added to CRM Customers`
    );
    saveState(state);
    return {
      success: true,
      result: newClient,
      message: `${lead.name} (${lead.company}) has been converted to a Customer!`,
    };
  },

  mail(entity, data = {}) {
    return {
      success: true,
      message: `Demo preview: ${entity} email simulated for ${data.email || 'client recipient'} (no external email sent).`,
    };
  },
};

