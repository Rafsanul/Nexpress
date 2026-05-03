const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

// Import routes
const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const messageRoutes = require('./routes/messageRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI;

console.log('🔄 Connecting to MongoDB Atlas...');
console.log('URI:', MONGODB_URI.replace(/\/\/.*@/, '//<credentials>@')); // Hide password in logs

mongoose.connect(MONGODB_URI)
.then(() => {
    console.log('✅ MongoDB Atlas connected successfully');
    console.log('📊 Database: nexpress');
})
.catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('\n⚠️  Troubleshooting steps:');
    console.log('1. Check if cluster is ACTIVE in MongoDB Atlas');
    console.log('2. Verify username and password in .env file');
    console.log('3. Add your IP in Network Access (Allow from anywhere)');
    console.log('4. Wait 2-3 minutes after making changes\n');
});

// Routes
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/messages', messageRoutes);

// Basic route
app.get('/', (req, res) => {
    res.json({ 
        message: 'Welcome to Nexpress API',
        status: 'running',
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});

// Test route
app.get('/api/test', async (req, res) => {
    try {
        const state = mongoose.connection.readyState;
        const states = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting'
        };
        res.json({ 
            status: states[state],
            database: 'MongoDB Atlas'
        });
    } catch (error) {
        res.json({ error: error.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`🧪 Test: http://localhost:${PORT}/api/test\n`);
});