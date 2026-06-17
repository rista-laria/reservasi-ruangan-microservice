const db = require('./config/db');

async function testConnection() {
  try {
    const [result] = await db.query('SELECT 1');
    console.log('✅ Database connected successfully!');
    console.log('📦 Database:', process.env.DB_NAME);
    
    // Cek tabel users
    const [tables] = await db.query('SHOW TABLES');
    console.log('📋 Tables:', tables);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('📦 Database:', process.env.DB_NAME);
    process.exit(1);
  }
}

testConnection();