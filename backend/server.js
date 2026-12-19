require('dotenv').config();
const app = require('./src/app');
const db = require('./src/database/db');

const PORT = process.env.PORT || 8888;

const server = app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 Apex ERP CRM Server Running on http://localhost:${PORT}`);
  console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
  console.log(`👤 Default Admin: admin@admin.com / password: admin123`);
  console.log(`======================================================\n`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is in use. Retrying on port ${Number(PORT) + 1}...`);
    app.listen(Number(PORT) + 1);
  } else {
    console.error('Server error:', err);
  }
});

