import { app, initDb } from './app.js';
import dotenv from 'dotenv';

dotenv.config();

// Initialize database and start server
initDb().then(() => {
  console.log('Database connected successfully');
  const PORT = process.env.PORT;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

