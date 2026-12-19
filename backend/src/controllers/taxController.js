const db = require('../database/db');

const list = async (req, res) => {
  const taxes = await db.collection('taxes').all();
  return res.json({ success: true, result: taxes });
};

const create = async (req, res) => {
  const { taxName, taxValue = 0, isDefault = false } = req.body;
  if (!taxName) return res.status(400).json({ success: false, message: 'Tax name required' });

  const id = `tax-${Date.now().toString().slice(-4)}`;
  const created = await db.collection('taxes').create({
    id,
    taxName,
    taxValue: Number(taxValue),
    isDefault: Boolean(isDefault),
  });

  return res.json({ success: true, result: created, message: 'Tax rate added!' });
};

const remove = async (req, res) => {
  const { id } = req.params;
  const deleted = await db.collection('taxes').findByIdAndDelete(id);
  return res.json({ success: true, result: deleted, message: 'Tax rate removed.' });
};

module.exports = { list, create, delete: remove };

