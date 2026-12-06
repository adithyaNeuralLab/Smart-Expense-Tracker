import { connectDB, disconnectDB } from './config/db.js';
import { ensureDemoUserAndSeed } from './services/seedService.js';

async function runSeed() {
  await connectDB();
  await ensureDemoUserAndSeed();
  console.log('Seed data inserted successfully');
  console.log('Login with: demo@expense.com / password123');
  await disconnectDB();
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
