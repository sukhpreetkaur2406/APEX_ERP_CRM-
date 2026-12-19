const db = require('./db');

async function runSeed() {
  console.log('Running explicit database re-seed...');
  await db.seed();
  console.log('Database re-seed finished successfully!');
  process.exit(0);
}

runSeed();

