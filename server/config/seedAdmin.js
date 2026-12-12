import User from '../models/User.js';

const ADMIN_LOGIN = 'Auto2027';
const ADMIN_PASSWORD = process.env.ADMIN_SEED_PASSWORD || 'Demo27';

export async function ensureAdminUser() {
  const existingAdmin = await User.findOne({ login: ADMIN_LOGIN });

  if (!existingAdmin) {
    await User.create({
      login: ADMIN_LOGIN,
      password: ADMIN_PASSWORD,
      fullName: 'Администратор',
      phone: '+7 (000) 000-00-00',
      email: 'admin@autozakaz.local',
      role: 'admin',
    });
    return;
  }

  let needsSave = false;

  if (existingAdmin.role !== 'admin') {
    existingAdmin.role = 'admin';
    needsSave = true;
  }

  if (!existingAdmin.password) {
    existingAdmin.password = ADMIN_PASSWORD;
    needsSave = true;
  }

  if (needsSave) {
    await existingAdmin.save();
  }
}