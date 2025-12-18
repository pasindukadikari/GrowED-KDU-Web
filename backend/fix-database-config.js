#!/usr/bin/env node

/**
 * Script to fix database configuration for Node.js backend
 * This ensures it uses the same database as Spring Boot backend
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, '.env.example');

console.log('🔧 Fixing database configuration for Node.js backend...\n');

// Read current .env file if it exists
let currentEnv = {};
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    if (line && !line.startsWith('#') && line.includes('=')) {
      const [key, ...valueParts] = line.split('=');
      if (key && valueParts.length > 0) {
        currentEnv[key.trim()] = valueParts.join('=').trim();
      }
    }
  });
  console.log('📖 Current .env configuration found');
} else {
  console.log('📝 No .env file found, will create one');
}

// Update database configuration to match Spring Boot
const updatedEnv = {
  ...currentEnv,
  DB_HOST: currentEnv.DB_HOST || '127.0.0.1',
  DB_PORT: currentEnv.DB_PORT || '3306',
  DB_USER: currentEnv.DB_USER || 'root',
  DB_PASS: currentEnv.DB_PASS || 'root',
  DB_NAME: 'growed_kdu', // Force use the same database as Spring Boot
  // Keep other existing configurations
  SMTP_HOST: currentEnv.SMTP_HOST || 'smtp.ethereal.email',
  SMTP_PORT: currentEnv.SMTP_PORT || '587',
  APP_PORT: currentEnv.APP_PORT || '4001',
  FRONTEND_ORIGIN: currentEnv.FRONTEND_ORIGIN || 'http://localhost:5173'
};

// Write updated .env file
const envContent = Object.entries(updatedEnv)
  .map(([key, value]) => `${key}=${value}`)
  .join('\n');

fs.writeFileSync(envPath, envContent);

console.log('✅ Database configuration updated!');
console.log(`📊 Database: ${updatedEnv.DB_NAME}`);
console.log(`🌐 Host: ${updatedEnv.DB_HOST}:${updatedEnv.DB_PORT}`);
console.log(`👤 User: ${updatedEnv.DB_USER}`);

console.log('\n🎯 Next steps:');
console.log('1. Restart your Node.js backend server');
console.log('2. Ensure both backends are now using the same database');
console.log('3. Test chat functionality between student and admin interfaces');

console.log('\n⚠️  Important:');
console.log('- Make sure MySQL server is running');
console.log('- Ensure "growed_kdu" database exists');
console.log('- Both backends should now share the same chat data');
