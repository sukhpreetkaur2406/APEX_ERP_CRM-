const db = require('../database/db');

const list = async (req, res) => {
  const { q = '', status, client, page = 1, limit = 10 } = req.query;
  let quotes = await db.collection('quotes').all();
  const clients = await db.collection('clients').all();

  quotes = quotes.map((qItem) => {
    const cl = clients.find((c) => c.id === qItem.client || c._id === qItem.client);
    return {
      ...qItem,
      clientName: qItem.clientName || (cl ? cl.name : 'Unknown Client'),
    };
  });

  if (q) {
    const search = q.toLowerCase();
    quotes = quotes.filter(
      (item) =>
        (item.number && item.number.toLowerCase().includes(search)) ||
        (item.clientName && item.clientName.toLowerCase().includes(search))
    );
  }

  if (status && status !== 'all') {
    quotes = quotes.filter((item) => (item.status || '').toLowerCase() === status.toLowerCase());
  }

  if (client) {
    quotes = quotes.filter((item) => item.client === client);
  }

  quotes.sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));

  const total = quotes.length;
  const startIndex = (page - 1) * limit;
  const paginated = quotes.slice(startIndex, startIndex + Number(limit));

  return res.json({
    success: true,
    result: paginated,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      count: total,
    },
  });
};

const listAll = async (req, res) => {
  const quotes = await db.collection('quotes').all();
  return res.json({
    success: true,
    result: quotes,
  });
};

const read = async (req, res) => {
  const { id } = req.params;
  const quote = await db.collection('quotes').findById(id);

  if (!quote) {
    return res.status(404).json({
      success: false,
      message: 'Quote not found',
    });
  }

  const client = await db.collection('clients').findById(quote.client);

  return res.json({
    success: true,
    result: {
      ...quote,
      clientDetails: client || {},
    },
  });
};

const create = async (req, res) => {
  const {
    client,
    number,
    date,
    expiryDate,
    currency = 'USD',
    taxRate = 10,
    discount = 0,
    items = [],
    notes = '',
    terms = '',
    status = 'sent',
  } = req.body;

  if (!client) {
    return res.status(400).json({
      success: false,
      message: 'Client selection is required.',
    });
  }

  const clientDoc = await db.collection('clients').findById(client);
  const clientName = clientDoc ? clientDoc.name : 'Client';

  const processedItems = items.map((item, idx) => {
    const qty = Number(item.quantity) || 1;
    const prc = Number(item.price) || 0;
    return {
      id: item.id || `qitem-${Date.now()}-${idx}`,
      name: item.name || 'Service Item',
      description: item.description || '',
      quantity: qty,
      price: prc,
      total: qty * prc,
    };
  });

  const subtotal = processedItems.reduce((acc, it) => acc + it.total, 0);
  const taxTotal = Math.round(((subtotal * Number(taxRate)) / 100) * 100) / 100;
  const total = Math.max(0, subtotal + taxTotal - Number(discount || 0));

  let qtNumber = number;
  if (!qtNumber) {
    const existing = await db.collection('quotes').all();
    const count = existing.length + 1;
    qtNumber = `QT-2026-${String(count).padStart(3, '0')}`;
  }

  const id = `qt-${Date.now().toString().slice(-6)}`;
  const newQuote = await db.collection('quotes').create({
    id,
    number: qtNumber,
    client,
    clientName,
    date: date || new Date().toISOString().split('T')[0],
    expiryDate: expiryDate || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    currency,
    taxRate: Number(taxRate),
    subtotal,
    taxTotal,
    discount: Number(discount) || 0,
    total,
    status,
    notes,
    terms,
    items: processedItems,
  });

  return res.json({
    success: true,
    result: newQuote,
    message: 'Quote created successfully!',
  });
};

const update = async (req, res) => {
  const { id } = req.params;
  const quote = await db.collection('quotes').findById(id);

  if (!quote) {
    return res.status(404).json({
      success: false,
      message: 'Quote not found',
    });
  }

  const {
    client,
    number,
    date,
    expiryDate,
    currency,
    taxRate,
    discount,
    items,
    notes,
    terms,
    status,
  } = req.body;

  let clientName = quote.clientName;
  if (client && client !== quote.client) {
    const clientDoc = await db.collection('clients').findById(client);
    if (clientDoc) clientName = clientDoc.name;
  }

  let processedItems = quote.items;
  let subtotal = quote.subtotal;
  let taxTotal = quote.taxTotal;
  let total = quote.total;

  if (items) {
    processedItems = items.map((item, idx) => {
      const qty = Number(item.quantity) || 1;
      const prc = Number(item.price) || 0;
      return {
        id: item.id || `qitem-${Date.now()}-${idx}`,
        name: item.name || 'Service Item',
        description: item.description || '',
        quantity: qty,
        price: prc,
        total: qty * prc,
      };
    });
    subtotal = processedItems.reduce((acc, it) => acc + it.total, 0);
    const rate = taxRate !== undefined ? Number(taxRate) : quote.taxRate;
    taxTotal = Math.round(((subtotal * rate) / 100) * 100) / 100;
    const disc = discount !== undefined ? Number(discount) : quote.discount;
    total = Math.max(0, subtotal + taxTotal - disc);
  }

  const updatedQuote = await db.collection('quotes').findByIdAndUpdate(id, {
    client: client || quote.client,
    clientName,
    number: number || quote.number,
    date: date || quote.date,
    expiryDate: expiryDate || quote.expiryDate,
    currency: currency || quote.currency,
    taxRate: taxRate !== undefined ? Number(taxRate) : quote.taxRate,
    discount: discount !== undefined ? Number(discount) : quote.discount,
    items: processedItems,
    subtotal,
    taxTotal,
    total,
    status: status || quote.status,
    notes: notes !== undefined ? notes : quote.notes,
    terms: terms !== undefined ? terms : quote.terms,
  });

  return res.json({
    success: true,
    result: updatedQuote,
    message: 'Quote updated successfully!',
  });
};

const remove = async (req, res) => {
  const { id } = req.params;
  const deleted = await db.collection('quotes').findByIdAndDelete(id);

  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: 'Quote not found',
    });
  }

  return res.json({
    success: true,
    result: deleted,
    message: 'Quote deleted successfully.',
  });
};

// 1-Click Convert Quote to Invoice
const convert = async (req, res) => {
  const { id } = req.params;
  const quote = await db.collection('quotes').findById(id);

  if (!quote) {
    return res.status(404).json({
      success: false,
      message: 'Quote not found for conversion.',
    });
  }

  const existingInvoices = await db.collection('invoices').all();
  const count = existingInvoices.length + 1;
  const invNumber = `INV-2026-${String(count).padStart(3, '0')}`;

  const invoiceId = `inv-${Date.now().toString().slice(-6)}`;
  const newInvoice = await db.collection('invoices').create({
    id: invoiceId,
    number: invNumber,
    quoteId: quote.id,
    quoteNumber: quote.number,
    client: quote.client,
    clientName: quote.clientName,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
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
    items: quote.items || [],
  });

  // Mark quote as accepted
  await db.collection('quotes').findByIdAndUpdate(id, {
    status: 'accepted',
  });

  return res.json({
    success: true,
    result: newInvoice,
    message: `Quote ${quote.number} successfully converted to Invoice ${invNumber}!`,
  });
};

module.exports = {
  list,
  listAll,
  read,
  create,
  update,
  delete: remove,
  convert,
};

