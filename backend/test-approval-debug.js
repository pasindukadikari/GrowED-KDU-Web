import { getDb } from './models/database.js';

async function testApprovalQueries() {
  console.log('=== Testing Approval Queries ===\n');
  
  try {
    const db = getDb();
    
    // Test 1: Simple count
    console.log('1. Testing simple count...');
    try {
      const [result1] = await db.execute('SELECT COUNT(*) as total FROM approval_requests');
      console.log('✅ Simple count result:', result1[0].total);
    } catch (error) {
      console.log('❌ Simple count error:', error.message);
    }
    
    // Test 2: Query with no filters (old method with empty WHERE)
    console.log('\n2. Testing query with empty WHERE clause...');
    try {
      const query2 = `
        SELECT COUNT(*) as total
        FROM approval_requests ar
        
      `.trim();
      console.log('Query:', JSON.stringify(query2));
      console.log('Placeholders:', (query2.match(/\?/g) || []).length);
      const [result2] = await db.execute(query2, []);
      console.log('✅ Empty WHERE result:', result2[0].total);
    } catch (error) {
      console.log('❌ Empty WHERE error:', error.message);
    }
    
    // Test 3: Query with no filters (new method)
    console.log('\n3. Testing query without WHERE clause...');
    try {
      const query3 = 'SELECT COUNT(*) as total FROM approval_requests ar';
      console.log('Query:', JSON.stringify(query3));
      console.log('Placeholders:', (query3.match(/\?/g) || []).length);
      const [result3] = await db.execute(query3, []);
      console.log('✅ No WHERE result:', result3[0].total);
    } catch (error) {
      console.log('❌ No WHERE error:', error.message);
    }
    
    // Test 4: Query with one filter
    console.log('\n4. Testing query with one filter...');
    try {
      const query4 = `
        SELECT COUNT(*) as total
        FROM approval_requests ar
        WHERE ar.status = ?
      `.trim();
      console.log('Query:', JSON.stringify(query4));
      console.log('Placeholders:', (query4.match(/\?/g) || []).length);
      const [result4] = await db.execute(query4, ['PENDING']);
      console.log('✅ One filter result:', result4[0].total);
    } catch (error) {
      console.log('❌ One filter error:', error.message);
    }
    
    // Test 5: Complex query with JOINs and no filters
    console.log('\n5. Testing complex query with JOINs, no filters...');
    try {
      const query5 = `
        SELECT 
          ar.*,
          requested_by.username as requested_by_username
        FROM approval_requests ar
        LEFT JOIN admin_users requested_by ON ar.requested_by = requested_by.id
        ORDER BY ar.created_at DESC
        LIMIT ? OFFSET ?
      `.trim();
      console.log('Query:', JSON.stringify(query5));
      console.log('Placeholders:', (query5.match(/\?/g) || []).length);
      const [result5] = await db.execute(query5, [10, 0]);
      console.log('✅ Complex query result:', result5.length, 'rows');
    } catch (error) {
      console.log('❌ Complex query error:', error.message);
    }
    
    // Test 6: Complex query with JOINs and filters
    console.log('\n6. Testing complex query with JOINs and filters...');
    try {
      const query6 = `
        SELECT 
          ar.*,
          requested_by.username as requested_by_username
        FROM approval_requests ar
        LEFT JOIN admin_users requested_by ON ar.requested_by = requested_by.id
        WHERE ar.status = ? AND ar.request_type = ?
        ORDER BY ar.created_at DESC
        LIMIT ? OFFSET ?
      `.trim();
      console.log('Query:', JSON.stringify(query6));
      console.log('Placeholders:', (query6.match(/\?/g) || []).length);
      const [result6] = await db.execute(query6, ['PENDING', 'LECTURER', 10, 0]);
      console.log('✅ Complex filtered query result:', result6.length, 'rows');
    } catch (error) {
      console.log('❌ Complex filtered query error:', error.message);
    }
    
    // Test 7: Dynamic query building (current method)
    console.log('\n7. Testing dynamic query building...');
    try {
      const status = 'PENDING';
      const type = 'LECTURER';
      
      const conditions = [];
      const params = [];
      
      if (status) {
        conditions.push('ar.status = ?');
        params.push(status);
      }
      
      if (type) {
        conditions.push('ar.request_type = ?');
        params.push(type);
      }
      
      let query7 = `SELECT COUNT(*) as total FROM approval_requests ar`;
      
      if (conditions.length > 0) {
        query7 += ` WHERE ${conditions.join(' AND ')}`;
      }
      
      console.log('Conditions:', conditions);
      console.log('Params:', params);
      console.log('Query:', JSON.stringify(query7));
      console.log('Placeholders:', (query7.match(/\?/g) || []).length);
      console.log('Params count:', params.length);
      
      const [result7] = await db.execute(query7, params);
      console.log('✅ Dynamic query result:', result7[0].total);
    } catch (error) {
      console.log('❌ Dynamic query error:', error.message);
    }
    
    // Test 8: Dynamic query with no filters
    console.log('\n8. Testing dynamic query with no filters...');
    try {
      const conditions = [];
      const params = [];
      
      let query8 = `SELECT COUNT(*) as total FROM approval_requests ar`;
      
      if (conditions.length > 0) {
        query8 += ` WHERE ${conditions.join(' AND ')}`;
      }
      
      console.log('Conditions:', conditions);
      console.log('Params:', params);
      console.log('Query:', JSON.stringify(query8));
      console.log('Placeholders:', (query8.match(/\?/g) || []).length);
      console.log('Params count:', params.length);
      
      const [result8] = await db.execute(query8, params);
      console.log('✅ Dynamic no-filter query result:', result8[0].total);
    } catch (error) {
      console.log('❌ Dynamic no-filter query error:', error.message);
    }
    
  } catch (error) {
    console.error('Database connection error:', error);
  }
  
  console.log('\n=== Test Complete ===');
}

// Run the test
testApprovalQueries().catch(console.error);
