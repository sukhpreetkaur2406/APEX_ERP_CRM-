const db = require('../database/db');

const list = async (req, res) => {
  const { q = '', category } = req.query;
  let expenses = await db.collection('expenses').all();

  if (q) {
    const search = q.toLowerCase();
    expenses = expenses.filter(
      (e) =>
        (e.title && e.title.toLowerCase().includes(search)) ||
        (e.category && e.category.toLowerCase().includes(search)) ||
        (e.reference && e.reference.toLowerCase().includes(search))
    );
  }

  if (category && category !== 'all') {
    expenses = expenses.filter((e) => e.category === category);
  }

  expenses.sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));

  return res.json({
    success: true,
    result: expenses,
  });
};

const create = async (req, res) => {
  const { title, category = 'General', amount, date, paymentMode = 'Cash', reference = '', notes = '' } = req.body;

  if (!title || !amount) {
    return res.status(400).json({
      success: false,
      message: 'Title and amount are required.',
    });
  }

  const id = `exp-${Date.now().toString().slice(-6)}`;
  const newExpense = await db.collection('expenses').create({
    id,
    title,
    category,
    amount: Number(amount),
    date: date || new Date().toISOString().split('T')[0],
    paymentMode,
    reference,
    notes,
  });

  return res.json({
    success: true,
    result: newExpense,
    message: 'Expense recorded successfully!',
  });
};

const remove = async (req, res) => {
  const { id } = req.params;
  const deleted = await db.collection('expenses').findByIdAndDelete(id);

  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Expense not found' });
  }

  return res.json({
    success: true,
    result: deleted,
    message: 'Expense deleted.',
  });
};

module.exports = {
  list,
  create,
  delete: remove,
};

