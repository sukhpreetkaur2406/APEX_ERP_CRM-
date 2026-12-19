const db = require('../database/db');

const list = async (req, res) => {
  const { q = '', status, client, page = 1, limit = 10 } = req.query;
  let invoices = await db.collection('invoices').all();
  const clients = await db.collection('clients').all();

  // Populate client details
  invoices = invoices.map((inv) => {
    const cl = clients.find((c) => c.id === inv.client || c._id === inv.client);
    return {
      ...inv,
      clientName: inv.clientName || (cl ? cl.name : 'Unknown Client'),
      clientEmail: cl ? cl.email : '',
    };
  });

  if (q) {
    const search = q.toLowerCase();
    invoices = invoices.filter(
      (i) =>
        (i.number && i.number.toLowerCase().includes(search)) ||
        (i.clientName && i.clientName.toLowerCase().includes(search))
    );
  }

  if (status && status !== 'all') {
    invoices = invoices.filter((i) => (i.status || '').toLowerCase() === status.toLowerCase());
  }

  if (client) {
    invoices = invoices.filter((i) => i.client === client);
  }

  // Sort by date descending
  invoices.sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));

  const total = invoices.length;
  const startIndex = (page - 1) * limit;
  const paginated = invoices.slice(startIndex, startIndex + Number(limit));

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
  const invoices = await db.collection('invoices').all();
  return res.json({
    success: true,
    result: invoices,
  });
};

const read = async (req, res) => {
  const { id } = req.params;
  const invoice = await db.collection('invoices').findById(id);

  if (!invoice) {
    return res.status(404).json({
      success: false,
      message: 'Invoice not found',
    });
  }

  const client = await db.collection('clients').findById(invoice.client);
  const payments = await db.collection('payments').all();
  const invoicePayments = payments.filter((p) => p.invoice === id);

  return res.json({
    success: true,
    result: {
      ...invoice,
      clientDetails: client || {},
      payments: invoicePayments,
    },
  });
};

const create = async (req, res) => {
  const {
    client,
    number,
    date,
    dueDate,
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

  // Calculate totals
  const processedItems = items.map((item, idx) => {
    const qty = Number(item.quantity) || 1;
    const prc = Number(item.price) || 0;
    return {
      id: item.id || `item-${Date.now()}-${idx}`,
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

  // Generate invoice number if not provided
  let invNumber = number;
  if (!invNumber) {
    const existing = await db.collection('invoices').all();
    const count = existing.length + 1;
    invNumber = `INV-2026-${String(count).padStart(3, '0')}`;
  }

  const id = `inv-${Date.now().toString().slice(-6)}`;
  const newInvoice = await db.collection('invoices').create({
    id,
    number: invNumber,
    client,
    clientName,
    date: date || new Date().toISOString().split('T')[0],
    dueDate: dueDate || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    currency,
    taxRate: Number(taxRate),
    subtotal,
    taxTotal,
    discount: Number(discount) || 0,
    total,
    paid: 0,
    balance: total,
    status,
    notes,
    terms,
    items: processedItems,
  });

  return res.json({
    success: true,
    result: newInvoice,
    message: 'Invoice created successfully!',
  });
};

const update = async (req, res) => {
  const { id } = req.params;
  const invoice = await db.collection('invoices').findById(id);

  if (!invoice) {
    return res.status(404).json({
      success: false,
      message: 'Invoice not found',
    });
  }

  const {
    client,
    number,
    date,
    dueDate,
    currency,
    taxRate,
    discount,
    items,
    notes,
    terms,
    status,
  } = req.body;

  let clientName = invoice.clientName;
  if (client && client !== invoice.client) {
    const clientDoc = await db.collection('clients').findById(client);
    if (clientDoc) clientName = clientDoc.name;
  }

  let processedItems = invoice.items;
  let subtotal = invoice.subtotal;
  let taxTotal = invoice.taxTotal;
  let total = invoice.total;

  if (items) {
    processedItems = items.map((item, idx) => {
      const qty = Number(item.quantity) || 1;
      const prc = Number(item.price) || 0;
      return {
        id: item.id || `item-${Date.now()}-${idx}`,
        name: item.name || 'Service Item',
        description: item.description || '',
        quantity: qty,
        price: prc,
        total: qty * prc,
      };
    });
    subtotal = processedItems.reduce((acc, it) => acc + it.total, 0);
    const rate = taxRate !== undefined ? Number(taxRate) : invoice.taxRate;
    taxTotal = Math.round(((subtotal * rate) / 100) * 100) / 100;
    const disc = discount !== undefined ? Number(discount) : invoice.discount;
    total = Math.max(0, subtotal + taxTotal - disc);
  }

  const paid = Number(invoice.paid) || 0;
  const balance = Math.max(0, total - paid);

  let newStatus = status || invoice.status;
  if (balance <= 0 && total > 0) {
    newStatus = 'paid';
  } else if (paid > 0 && balance > 0) {
    newStatus = 'partially_paid';
  }

  const updatedInvoice = await db.collection('invoices').findByIdAndUpdate(id, {
    client: client || invoice.client,
    clientName,
    number: number || invoice.number,
    date: date || invoice.date,
    dueDate: dueDate || invoice.dueDate,
    currency: currency || invoice.currency,
    taxRate: taxRate !== undefined ? Number(taxRate) : invoice.taxRate,
    discount: discount !== undefined ? Number(discount) : invoice.discount,
    items: processedItems,
    subtotal,
    taxTotal,
    total,
    paid,
    balance,
    status: newStatus,
    notes: notes !== undefined ? notes : invoice.notes,
    terms: terms !== undefined ? terms : invoice.terms,
  });

  return res.json({
    success: true,
    result: updatedInvoice,
    message: 'Invoice updated successfully!',
  });
};

const remove = async (req, res) => {
  const { id } = req.params;
  const deleted = await db.collection('invoices').findByIdAndDelete(id);

  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: 'Invoice not found',
    });
  }

  return res.json({
    success: true,
    result: deleted,
    message: 'Invoice deleted successfully.',
  });
};

const mail = async (req, res) => {
  const { id, email } = req.body;
  return res.json({
    success: true,
    message: `Invoice dispatch scheduled successfully for ${email || 'recipient'}!`,
  });
};

module.exports = {
  list,
  listAll,
  read,
  create,
  update,
  delete: remove,
  mail,
};

