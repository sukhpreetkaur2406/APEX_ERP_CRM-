const db = require('../database/db');

const list = async (req, res) => {
  const { q = '', client, invoice, page = 1, limit = 10 } = req.query;
  let payments = await db.collection('payments').all();
  const clients = await db.collection('clients').all();

  payments = payments.map((p) => {
    const cl = clients.find((c) => c.id === p.client || c._id === p.client);
    return {
      ...p,
      clientName: p.clientName || (cl ? cl.name : 'Unknown Client'),
    };
  });

  if (q) {
    const search = q.toLowerCase();
    payments = payments.filter(
      (p) =>
        (p.number && p.number.toLowerCase().includes(search)) ||
        (p.invoiceNumber && p.invoiceNumber.toLowerCase().includes(search)) ||
        (p.clientName && p.clientName.toLowerCase().includes(search)) ||
        (p.reference && p.reference.toLowerCase().includes(search))
    );
  }

  if (client) {
    payments = payments.filter((p) => p.client === client);
  }

  if (invoice) {
    payments = payments.filter((p) => p.invoice === invoice);
  }

  payments.sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));

  const total = payments.length;
  const startIndex = (page - 1) * limit;
  const paginated = payments.slice(startIndex, startIndex + Number(limit));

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
  const payments = await db.collection('payments').all();
  return res.json({
    success: true,
    result: payments,
  });
};

const create = async (req, res) => {
  const {
    invoice: invoiceId,
    amount,
    paymentMode = 'Bank Transfer',
    date,
    reference = '',
    notes = '',
  } = req.body;

  if (!invoiceId) {
    return res.status(400).json({
      success: false,
      message: 'Associated invoice is required.',
    });
  }

  const paymentAmount = Number(amount);
  if (!paymentAmount || paymentAmount <= 0) {
    return res.status(400).json({
      success: false,
      message: 'A valid payment amount greater than 0 is required.',
    });
  }

  const invoice = await db.collection('invoices').findById(invoiceId);
  if (!invoice) {
    return res.status(404).json({
      success: false,
      message: 'Invoice not found.',
    });
  }

  const existingPayments = await db.collection('payments').all();
  const count = existingPayments.length + 1;
  const payNumber = `PAY-2026-${String(count).padStart(3, '0')}`;

  const paymentId = `pay-${Date.now().toString().slice(-6)}`;
  const newPayment = await db.collection('payments').create({
    id: paymentId,
    number: payNumber,
    invoice: invoice.id,
    invoiceNumber: invoice.number,
    client: invoice.client,
    clientName: invoice.clientName,
    amount: paymentAmount,
    paymentMode,
    date: date || new Date().toISOString().split('T')[0],
    reference,
    notes,
  });

  // Automatically update Invoice paid, balance, and status
  const currentPaid = Number(invoice.paid) || 0;
  const updatedPaid = currentPaid + paymentAmount;
  const updatedBalance = Math.max(0, Number(invoice.total) - updatedPaid);

  let newStatus = 'partially_paid';
  if (updatedBalance <= 0) {
    newStatus = 'paid';
  }

  await db.collection('invoices').findByIdAndUpdate(invoice.id, {
    paid: updatedPaid,
    balance: updatedBalance,
    status: newStatus,
  });

  return res.json({
    success: true,
    result: newPayment,
    message: `Payment of $${paymentAmount} successfully recorded! Invoice status updated to ${newStatus}.`,
  });
};

const remove = async (req, res) => {
  const { id } = req.params;
  const payment = await db.collection('payments').findById(id);

  if (!payment) {
    return res.status(404).json({
      success: false,
      message: 'Payment not found',
    });
  }

  // Deduct from invoice if attached
  if (payment.invoice) {
    const invoice = await db.collection('invoices').findById(payment.invoice);
    if (invoice) {
      const updatedPaid = Math.max(0, (Number(invoice.paid) || 0) - Number(payment.amount));
      const updatedBalance = Math.max(0, Number(invoice.total) - updatedPaid);
      let newStatus = 'sent';
      if (updatedBalance <= 0 && invoice.total > 0) newStatus = 'paid';
      else if (updatedPaid > 0) newStatus = 'partially_paid';

      await db.collection('invoices').findByIdAndUpdate(invoice.id, {
        paid: updatedPaid,
        balance: updatedBalance,
        status: newStatus,
      });
    }
  }

  const deleted = await db.collection('payments').findByIdAndDelete(id);

  return res.json({
    success: true,
    result: deleted,
    message: 'Payment removed successfully.',
  });
};

module.exports = {
  list,
  listAll,
  create,
  delete: remove,
};

