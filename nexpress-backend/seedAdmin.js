const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

const seedAdmin = async () => {
    try {
        console.log('🔄 Connecting to MongoDB Atlas...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected successfully');

        // Check if admin exists
        const adminExists = await User.findOne({ role: 'admin' });
        
        if (adminExists) {
            console.log('Admin user already exists:', adminExists.email);
        } else {
            // Create admin user
            const admin = new User({
                name: 'Admin',
                email: 'admin@nexpress.com',
                password: 'admin123',
                phone: '01XXXXXXXXX',
                address: 'Nexpress Office',
                role: 'admin'
            });

            await admin.save();
            console.log('✅ Admin user created successfully!');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('📧 Email: admin@nexpress.com');
            console.log('🔑 Password: admin123');
            console.log('⚠️  Please change password after first login!');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━');
        }

        // Add some sample products if empty
        const Product = require('./models/Product');
        const productCount = await Product.countDocuments();
        
        if (productCount === 0) {
            const sampleProducts = [
                {
                    name: 'Wireless Headphones',
                    description: 'High-quality wireless headphones with noise cancellation and comfortable ear cushions for long listening sessions.',
                    price: 2500,
                    category: 'Electronics',
                    stock: 50,
                    image: 'https://via.placeholder.com/300x200?text=Headphones'
                },
                {
                    name: 'Smart Watch Pro',
                    description: 'Advanced smartwatch with heart rate monitoring, GPS tracking, and 7-day battery life.',
                    price: 4500,
                    category: 'Electronics',
                    stock: 30,
                    image: 'https://via.placeholder.com/300x200?text=Smartwatch'
                },
                {
                    name: 'Premium Cotton T-Shirt',
                    description: 'Soft and comfortable cotton t-shirt available in multiple colors. Perfect for casual wear.',
                    price: 800,
                    category: 'Clothing',
                    stock: 100,
                    image: 'https://via.placeholder.com/300x200?text=T-Shirt'
                },
                {
                    name: 'Running Shoes',
                    description: 'Lightweight running shoes with responsive cushioning and breathable mesh upper.',
                    price: 3200,
                    category: 'Shoes',
                    stock: 40,
                    image: 'https://via.placeholder.com/300x200?text=Running+Shoes'
                },
                {
                    name: 'Laptop Backpack',
                    description: 'Durable laptop backpack with multiple compartments and USB charging port.',
                    price: 1800,
                    category: 'Accessories',
                    stock: 60,
                    image: 'https://via.placeholder.com/300x200?text=Backpack'
                },
                {
                    name: 'Water Bottle',
                    description: 'Insulated stainless steel water bottle, keeps drinks hot or cold for hours.',
                    price: 600,
                    category: 'Accessories',
                    stock: 150,
                    image: 'https://via.placeholder.com/300x200?text=Water+Bottle'
                }
            ];

            await Product.insertMany(sampleProducts);
            console.log('✅ 6 Sample products added successfully!');
        }

        await mongoose.disconnect();
        console.log('✅ Database setup complete!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.log('⚠️  Make sure:');
        console.log('1. Your IP is whitelisted in MongoDB Atlas Network Access');
        console.log('2. Database username and password are correct');
        console.log('3. Cluster is running');
        process.exit(1);
    }
};

seedAdmin();