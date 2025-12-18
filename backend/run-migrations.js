import { initDb, getDb } from './models/database.js';
import fs from 'fs';
import path from 'path';

async function runMigrations() {
  try {
    // Initialize database connection
    await initDb();
    const db = getDb();
    
    console.log('🚀 Running database migrations...');
    
    // Get all migration files
    const migrationsDir = path.join(process.cwd(), 'migrations');
    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort();
    
    console.log(`📁 Found ${migrationFiles.length} migration files`);
    
    // Run each migration
    for (const file of migrationFiles) {
      console.log(`⏳ Running migration: ${file}`);
      
      const migrationPath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(migrationPath, 'utf8');
      
      // Split SQL by semicolon to run multiple statements
      const statements = sql.split(';').filter(stmt => stmt.trim() !== '');
      
      for (const statement of statements) {
        if (statement.trim() !== '') {
          try {
            await db.query(statement);
            console.log(`✅ Executed: ${statement.substring(0, 50)}...`);
          } catch (err) {
            console.error(`❌ Error executing statement: ${statement.substring(0, 50)}...`);
            console.error('Error:', err.message);
            throw err;
          }
        }
      }
      
      console.log(`✅ Completed migration: ${file}\n`);
    }
    
    console.log('🎉 All migrations completed successfully!');
  } catch (err) {
    console.error('💥 Migration failed:', err);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

runMigrations();