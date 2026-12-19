const db = require('../database/db');

const list = async (req, res) => {
  const modes = await db.collection('paymentModes').all();
  return res.json({ success: true, result: modes });
};

const create = async (req, res) => {
  const { name, description = '', isDefault = false } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Payment mode name required' });

  const id = `pm-${Date.now().toString().slice(-4)}`;
  const created = await db.collection('paymentModes').create({
    id,
    name,
    description,
    isDefault: Boolean(isDefault),
    enabled: true,
  });

  return res.json({ success: true, result: created, message: 'Payment mode added!' });
};

const remove = async (req, res) => {
  const { id } = req.params;
  const deleted = await db.collection('paymentModes').findByIdAndDelete(id);
  return res.json({ success: true, result: deleted, message: 'Payment mode removed.' });
};

module.exports = { list, create, delete: remove };

