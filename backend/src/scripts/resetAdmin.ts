import { connectDatabase, disconnectDatabase } from '../config/db';
import { Admin } from '../models/Admin';
import { env } from '../config/env';

async function resetAdmin() {
  await connectDatabase();
  const adminEmail = (env.seedAdminEmail || 'admin@taxvatlawaid.com').toLowerCase();
  const password = env.seedAdminPassword || 'ChangeMeStrongPassword!2026';

  let admin = await Admin.findOne({ email: adminEmail }).select('+passwordHash');
  if (!admin) {
    console.log('Admin not found, creating new admin:', adminEmail);
    admin = await Admin.create({
      name: env.seedAdminName || 'Hossain Ahmed (Khan)',
      email: adminEmail,
      passwordHash: password,
      role: 'super_admin',
      isActive: true,
    });
    console.log('Created admin successfully.');
  } else {
    console.log('Admin found:', admin.email, 'Updating password...');
    admin.name = env.seedAdminName || 'Hossain Ahmed (Khan)';
    admin.passwordHash = password; // pre('save') hook will hash this!
    admin.isActive = true;
    await admin.save();
    console.log('Admin password updated and hashed successfully.');
  }

  // Verify match immediately
  const verified = await Admin.findOne({ email: adminEmail }).select('+passwordHash');
  const isMatch = await verified?.comparePassword(password);
  console.log('Verification check for password:', isMatch ? 'SUCCESS (MATCH)' : 'FAILED');

  await disconnectDatabase();
}

resetAdmin().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
