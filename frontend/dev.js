import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const concurrently = require('concurrently');

// Run frontend and backend concurrently
concurrently([
  { 
    command: 'cd server && npm start',
    name: 'backend',
    prefixColor: 'blue'
  },
  { 
    command: 'npm run dev',
    name: 'frontend',
    prefixColor: 'green'
  }
], {
  prefix: 'name',
  killOthers: ['failure', 'success'],
  restartTries: 3,
}).then(
  () => console.log('All processes exited successfully.'),
  (err) => console.error('One of the processes failed:', err)
);