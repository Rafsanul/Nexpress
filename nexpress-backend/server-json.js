const express = require('express');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Setup data directory
const DATA_DIR = path.join(__dirname, 'data');
fs.ensureDirSync(DATA_DIR);

const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

// Initialize empty JSON files
[USERS_FILE, PRODUCTS_FILE, ORDERS_FILE, MESSAGES_FILE].forEach(file => {
    if (!fs.existsSync(file)) fs.writeJsonSync(file, []);
});

// Seed initial data
const initData = async () => {
    let users = fs.readJsonSync(USERS_FILE);
    if (users.length === 0) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);
        users.push({
            _id: uuidv4(),
            name: 'Admin',
            email: 'admin@nexpress.com',
            password: hashedPassword,
            phone: '01XXXXXXXXX',
            address: 'Nexpress Office',
            role: 'admin',
            createdAt: new Date().toISOString()
        });
        fs.writeJsonSync(USERS_FILE, users);
        console.log('✅ Admin: admin@nexpress.com / admin123');
    }

    let products = fs.readJsonSync(PRODUCTS_FILE);
    if (products.length === 0) {
        const sampleProducts = [
            { name: 'Wireless Headphones', description: 'High-quality wireless headphones with noise cancellation', price: 2500, category: 'Electronics', stock: 50, image: 'https://via.placeholder.com/300x200?text=Headphones' },
            { name: 'Smart Watch Pro', description: 'Advanced smartwatch with health monitoring', price: 4500, category: 'Electronics', stock: 30, image: 'https://via.placeholder.com/300x200?text=Smartwatch' },
            { name: 'Cotton T-Shirt', description: 'Comfortable cotton t-shirt for daily wear', price: 800, category: 'Clothing', stock: 100, image: 'https://via.placeholder.com/300x200?text=T-Shirt' },
            { name: 'Running Shoes', description: 'Lightweight running shoes with cushioning', price: 3200, category: 'Shoes', stock: 40, image: 'https://via.placeholder.com/300x200?text=Shoes' },
            { name: 'Laptop Backpack', description: 'Durable backpack with USB charging port', price: 1800, category: 'Accessories', stock: 60, image: 'https://via.placeholder.com/300x200?text=Backpack' },
            { name: 'Water Bottle', description: 'Insulated steel bottle, keeps drinks cold', price: 600, category: 'Accessories', stock: 150, image: 'https://via.placeholder.com/300x200?text=Bottle' }
        ];
        sampleProducts.forEach(p => {
            products.push({ _id: uuidv4(), ...p, createdAt: new Date().toISOString() });
        });
        fs.writeJsonSync(PRODUCTS_FILE, products);
        console.log('✅ 6 Sample products added');
    }
};

// Auth middleware
const auth = (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        if (!token) return res.status(401).json({ message: 'No token' });
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
};

const adminAuth = (req, res, next) => {
    auth(req, res, () => {
        if (req.user.role === 'admin') next();
        else res.status(403).json({ message: 'Admin only' });
    });
};

// ============ USER ROUTES ============
app.post('/api/users/register', async (req, res) => {
    try {
        const { name, email, password, phone, address } = req.body;
        let users = fs.readJsonSync(USERS_FILE);
        if (users.find(u => u.email === email)) {
            return res.status(400).json({ message: 'User already exists' });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const user = { _id: uuidv4(), name, email, password: hashedPassword, phone, address, role: 'user', createdAt: new Date().toISOString() };
        users.push(user);
        fs.writeJsonSync(USERS_FILE, users);
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '30d' });
        res.status(201).json({ token, user: { id: user._id, name, email, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.post('/api/users/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const users = fs.readJsonSync(USERS_FILE);
        const user = users.find(u => u.email === email);
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '30d' });
        res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ============ PRODUCT ROUTES ============
app.get('/api/products', (req, res) => {
    res.json(fs.readJsonSync(PRODUCTS_FILE));
});

app.get('/api/products/:id', (req, res) => {
    const product = fs.readJsonSync(PRODUCTS_FILE).find(p => p._id === req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
});

app.post('/api/products', adminAuth, (req, res) => {
    const products = fs.readJsonSync(PRODUCTS_FILE);
    const product = { _id: uuidv4(), ...req.body, createdAt: new Date().toISOString() };
    products.push(product);
    fs.writeJsonSync(PRODUCTS_FILE, products);
    res.status(201).json(product);
});

app.put('/api/products/:id', adminAuth, (req, res) => {
    let products = fs.readJsonSync(PRODUCTS_FILE);
    const index = products.findIndex(p => p._id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Product not found' });
    products[index] = { ...products[index], ...req.body };
    fs.writeJsonSync(PRODUCTS_FILE, products);
    res.json(products[index]);
});

app.delete('/api/products/:id', adminAuth, (req, res) => {
    let products = fs.readJsonSync(PRODUCTS_FILE);
    products = products.filter(p => p._id !== req.params.id);
    fs.writeJsonSync(PRODUCTS_FILE, products);
    res.json({ message: 'Product deleted' });
});

// ============ ORDER ROUTES ============
app.post('/api/orders', auth, (req, res) => {
    const orders = fs.readJsonSync(ORDERS_FILE);
    const order = { _id: uuidv4(), ...req.body, user: req.user.id, paymentStatus: 'pending', orderStatus: 'pending', createdAt: new Date().toISOString() };
    orders.push(order);
    fs.writeJsonSync(ORDERS_FILE, orders);
    res.status(201).json(order);
});

app.get('/api/orders/my-orders', auth, (req, res) => {
    const orders = fs.readJsonSync(ORDERS_FILE);
    const products = fs.readJsonSync(PRODUCTS_FILE);
    let userOrders = orders.filter(o => o.user === req.user.id);
    userOrders = userOrders.map(order => ({
        ...order,
        products: order.products.map(item => ({ ...item, product: products.find(p => p._id === item.product) }))
    }));
    res.json(userOrders);
});

app.get('/api/orders/all', adminAuth, (req, res) => {
    const orders = fs.readJsonSync(ORDERS_FILE);
    const users = fs.readJsonSync(USERS_FILE);
    const products = fs.readJsonSync(PRODUCTS_FILE);
    let allOrders = orders.map(order => ({
        ...order,
        user: users.find(u => u._id === order.user),
        products: order.products.map(item => ({ ...item, product: products.find(p => p._id === item.product) }))
    }));
    res.json(allOrders);
});

app.put('/api/orders/:id/status', adminAuth, (req, res) => {
    let orders = fs.readJsonSync(ORDERS_FILE);
    const index = orders.findIndex(o => o._id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Order not found' });
    orders[index].orderStatus = req.body.orderStatus;
    fs.writeJsonSync(ORDERS_FILE, orders);
    res.json(orders[index]);
});

// ============ MESSAGE ROUTES ============
app.post('/api/messages', auth, (req, res) => {
    const messages = fs.readJsonSync(MESSAGES_FILE);
    const admin = fs.readJsonSync(USERS_FILE).find(u => u.role === 'admin');
    if (!admin) return res.status(404).json({ message: 'No admin found' });
    const message = { _id: uuidv4(), sender: req.user.id, receiver: admin._id, ...req.body, isRead: false, createdAt: new Date().toISOString() };
    messages.push(message);
    fs.writeJsonSync(MESSAGES_FILE, messages);
    res.status(201).json(message);
});

app.get('/api/messages/my-messages', auth, (req, res) => {
    const messages = fs.readJsonSync(MESSAGES_FILE);
    const users = fs.readJsonSync(USERS_FILE);
    let userMessages = messages.filter(m => m.sender === req.user.id || m.receiver === req.user.id);
    userMessages = userMessages.map(msg => ({
        ...msg,
        sender: users.find(u => u._id === msg.sender),
        receiver: users.find(u => u._id === msg.receiver)
    }));
    res.json(userMessages);
});

app.get('/api/messages/all', adminAuth, (req, res) => {
    const messages = fs.readJsonSync(MESSAGES_FILE);
    const users = fs.readJsonSync(USERS_FILE);
    res.json(messages.map(msg => ({
        ...msg,
        sender: users.find(u => u._id === msg.sender),
        receiver: users.find(u => u._id === msg.receiver)
    })));
});

app.post('/api/messages/:id/reply', adminAuth, (req, res) => {
    const messages = fs.readJsonSync(MESSAGES_FILE);
    const originalMessage = messages.find(m => m._id === req.params.id);
    if (!originalMessage) return res.status(404).json({ message: 'Message not found' });
    const reply = { _id: uuidv4(), sender: req.user.id, receiver: originalMessage.sender, subject: `Re: ${originalMessage.subject}`, message: req.body.message, isRead: false, createdAt: new Date().toISOString() };
    messages.push(reply);
    fs.writeJsonSync(MESSAGES_FILE, messages);
    res.status(201).json(reply);
});

// Health check
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to Nexpress API', status: 'running', storage: 'JSON files' });
});

// Start server
initData().then(() => {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`🚀 Server: http://localhost:${PORT}`);
        console.log(`📱 Frontend: http://localhost:3000`);
        console.log(`👤 Admin: admin@nexpress.com / admin123`);
        console.log('💾 Storage: JSON files (no MongoDB needed)');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    });
});