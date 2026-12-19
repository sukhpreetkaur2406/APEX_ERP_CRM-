const db = require('../database/db');

const list = async (req, res) => {
  const { q = '', status, page = 1, limit = 10 } = req.query;
  let clients = await db.collection('clients').all();

  if (q) {
    const search = q.toLowerCase();
    clients = clients.filter(
      (c) =>
        (c.name && c.name.toLowerCase().includes(search)) ||
        (c.company && c.company.toLowerCase().includes(search)) ||
        (c.email && c.email.toLowerCase().includes(search)) ||
        (c.phone && c.phone.toLowerCase().includes(search))
    );
  }

  if (status && status !== 'all') {
    clients = clients.filter((c) => (c.status || '').toLowerCase() === status.toLowerCase());
  }

  const total = clients.length;
  const startIndex = (page - 1) * limit;
  const paginated = clients.slice(startIndex, startIndex + Number(limit));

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
  const clients = await db.collection('clients').all();
  return res.json({
    success: true,
    result: clients,
  });
};

const read = async (req, res) => {
  const { id } = req.params;
  const client = await db.collection('clients').findById(id);

  if (!client) {
    return res.status(404).json({
      success: false,
      message: 'Client not found',
    });
  }

  const invoices = await db.collection('invoices').all();
  const clientInvoices = invoices.filter((i) => i.client === id);

  const payments = await db.collection('payments').all();
  const clientPayments = payments.filter((p) => p.client === id);

  return res.json({
    success: true,
    result: {
      ...client,
      invoices: clientInvoices,
      payments: clientPayments,
    },
  });
};

const create = async (req, res) => {
  const { name, company, email, phone, address, city, country, taxId, status } = req.body;

  if (!name && !company) {
    return res.status(400).json({
      success: false,
      message: 'Client name or company name is required.',
    });
  }

  const id = `cli-${Date.now().toString().slice(-6)}`;
  const newClient = await db.collection('clients').create({
    id,
    name: name || company,
    company: company || name,
    email: email || '',
    phone: phone || '',
    address: address || '',
    city: city || '',
    country: country || 'United States',
    taxId: taxId || '',
    status: status || 'active',
  });

  return res.json({
    success: true,
    result: newClient,
    message: 'Client added successfully!',
  });
};

const update = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const updatedClient = await db.collection('clients').findByIdAndUpdate(id, updates);

  if (!updatedClient) {
    return res.status(404).json({
      success: false,
      message: 'Client not found',
    });
  }

  return res.json({
    success: true,
    result: updatedClient,
    message: 'Client updated successfully!',
  });
};

const remove = async (req, res) => {
  const { id } = req.params;
  const deleted = await db.collection('clients').findByIdAndDelete(id);

  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: 'Client not found',
    });
  }

  return res.json({
    success: true,
    result: deleted,
    message: 'Client removed successfully.',
  });
};

module.exports = {
  list,
  listAll,
  read,
  create,
  update,
  delete: remove,
};

