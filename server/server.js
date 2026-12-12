import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';
import { ensureAdminUser } from './config/seedAdmin.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

connectDB()
  .then(async () => {
    await ensureAdminUser();

    app.listen(PORT, () => {
      console.log(`Сервер запущен на порту: ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Ошибка запуска сервера:', err.message);
    process.exit(1);
  });