const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkCounsellors() {
  try {
    const db = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'kdu_app_nodejs'
    });

    console.log('📋 Checking counsellors table...');
    const [rows] = await db.query('SELECT id, first_name, last_name, name, email, is_verified, created_at FROM counsellors ORDER BY created_at DESC');
    
    if (rows.length === 0) {
      console.log('❌ No counsellors found in database');
    } else {
      console.log(`✅ Found ${rows.length} counsellor(s):`);
      rows.forEach((row, index) => {
        console.log(`   ${index + 1}. ID: ${row.id}, Name: ${row.name}, Email: ${row.email}, Verified: ${row.is_verified}, Created: ${row.created_at}`);
      });
    }
    
    await db.end();
  } catch (error) {
    console.error('❌ Error checking counsellors:', error.message);
  }
}

checkCounsellors();