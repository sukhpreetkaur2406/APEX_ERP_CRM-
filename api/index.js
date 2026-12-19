const app = require('../backend/src/app');
const db = require('../backend/src/database/db');

module.exports = async (req, res) => {
  await db.ready;
  return app(req, res);
};

