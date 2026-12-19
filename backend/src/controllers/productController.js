const db = require('../database/db');

const list = async (req, res) => {
  const { q = '', category } = req.query;
  let products = await db.collection('products').all();

  if (q) {
    const search = q.toLowerCase();
    products = products.filter(
      (p) =>
        (p.name && p.name.toLowerCase().includes(search)) ||
        (p.sku && p.sku.toLowerCase().includes(search)) ||
        (p.description && p.description.toLowerCase().includes(search))
    );
  }

  if (category) {
    products = products.filter((p) => p.category === category);
  }

  return res.json({
    success: true,
    result: products,
  });
};

const create = async (req, res) => {
  const { name, sku, category = 'General', price = 0, taxRate = 10, description = '' } = req.body;

  if (!name) {
    return res.status(400).json({
      success: false,
      message: 'Product / Service name is required.',
    });
  }

  const id = `prod-${Date.now().toString().slice(-6)}`;
  const newProduct = await db.collection('products').create({
    id,
    name,
    sku: sku || `SKU-${Date.now().toString().slice(-4)}`,
    category,
    price: Number(price) || 0,
    taxRate: Number(taxRate) || 0,
    description,
  });

  return res.json({
    success: true,
    result: newProduct,
    message: 'Item added to catalog!',
  });
};

const update = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const updated = await db.collection('products').findByIdAndUpdate(id, updates);
  if (!updated) {
    return res.status(404).json({ success: false, message: 'Item not found' });
  }

  return res.json({
    success: true,
    result: updated,
    message: 'Item updated successfully!',
  });
};

const remove = async (req, res) => {
  const { id } = req.params;
  const deleted = await db.collection('products').findByIdAndDelete(id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Item not found' });
  }

  return res.json({
    success: true,
    result: deleted,
    message: 'Item removed from catalog.',
  });
};

module.exports = {
  list,
  create,
  update,
  delete: remove,
};

