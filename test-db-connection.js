const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();

async function test() {
  try {
    console.log('Testing database connection...');
    console.log('DATABASE_URL:', process.env.DATABASE_URL ? process.env.DATABASE_URL.replace(/:[^:@]+@/, ':****@') : 'NOT SET');
    await prisma.$connect();
    console.log('✅ Connection successful!');
    await prisma.$disconnect();
  } catch (error) {
    console.error('❌ Connection failed:');
    console.error('Error:', error.message);
    if (error.message.includes('DNS')) {
      console.error('\n💡 DNS Resolution Error Detected!');
      console.error('This usually means:');
      console.error('1. Connection string format is incorrect');
      console.error('2. Network/DNS issues');
      console.error('3. MongoDB Atlas cluster name is wrong');
      console.error('\nCheck your DATABASE_URL in .env.local');
    }
    process.exit(1);
  }
}

test();
