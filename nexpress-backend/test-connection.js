const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

console.log('Testing MongoDB connection...');
console.log('URI:', MONGODB_URI);

mongoose.connect(MONGODB_URI)
.then(() => {
    console.log('✅ Connection successful!');
    console.log('🎉 MongoDB Atlas is connected!');
    process.exit(0);
})
.catch(err => {
    console.log('❌ Connection failed:', err.message);
    console.log('\nTroubleshooting:');
    console.log('1. Check your IP in Network Access');
    console.log('2. Wait 2-3 minutes after adding IP');
    console.log('3. Verify username and password');
    process.exit(1);
});