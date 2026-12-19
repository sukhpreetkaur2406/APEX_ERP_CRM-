const db = require('../database/db');

const listAll = async (req, res) => {
  const settings = await db.collection('settings').all();
  return res.json({
    success: true,
    result: settings,
  });
};

const readBySettingKey = async (req, res) => {
  const { settingKey } = req.params;
  const settings = await db.collection('settings').all();
  const found = settings.find((s) => s.settingKey === settingKey);

  return res.json({
    success: true,
    result: found ? found.settingValue : null,
  });
};

const updateManySetting = async (req, res) => {
  const updates = req.body; // e.g. { company_name: "Apex Inc", currency_symbol: "$" }
  const currentSettings = await db.collection('settings').all();

  for (const [key, value] of Object.entries(updates)) {
    const existing = currentSettings.find((s) => s.settingKey === key);
    if (existing) {
      await db.collection('settings').findByIdAndUpdate(existing.id || existing._id, {
        settingValue: value,
      });
    } else {
      await db.collection('settings').create({
        settingCategory: 'custom',
        settingKey: key,
        settingValue: value,
      });
    }
  }

  const refreshed = await db.collection('settings').all();
  return res.json({
    success: true,
    result: refreshed,
    message: 'Settings updated successfully!',
  });
};

const updateBySettingKey = async (req, res) => {
  const { settingKey } = req.params;
  const { settingValue } = req.body;

  const currentSettings = await db.collection('settings').all();
  const existing = currentSettings.find((s) => s.settingKey === settingKey);

  if (existing) {
    await db.collection('settings').findByIdAndUpdate(existing.id || existing._id, {
      settingValue,
    });
  } else {
    await db.collection('settings').create({
      settingCategory: 'custom',
      settingKey,
      settingValue,
    });
  }

  return res.json({
    success: true,
    message: `Setting ${settingKey} updated successfully.`,
  });
};

module.exports = {
  listAll,
  readBySettingKey,
  updateManySetting,
  updateBySettingKey,
};

