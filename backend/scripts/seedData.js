const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load environment variables
dotenv.config({ path: './config.env' });

// Import models
const User = require('../models/User');
const Order = require('../models/Order');
const OrderStatus = require('../models/OrderStatus');

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected for seeding');
    } catch (error) {
        console.error('Database connection error:', error);
        process.exit(1);
    }
};

// Seed data
const seedData = async () => {
    try {
        // Clear existing data
        await User.deleteMany({});
        await Order.deleteMany({});
        await OrderStatus.deleteMany({});

        console.log('Cleared existing data');

        // Create test users
        const users = await User.create([
            {
                username: 'admin',
                email: 'admin@school.com',
                password: 'password123',
                role: 'admin',
                school_id: new mongoose.Types.ObjectId()
            },
            {
                username: 'school_admin',
                email: 'school@test.com',
                password: 'password123',
                role: 'school_admin',
                school_id: new mongoose.Types.ObjectId()
            },
            {
                username: 'trustee1',
                email: 'trustee1@test.com',
                password: 'password123',
                role: 'trustee',
                school_id: new mongoose.Types.ObjectId()
            }
        ]);

        console.log('Created test users');

        // Create dummy orders and order statuses
        const orders = [];
        const orderStatuses = [];

        const gateways = ['PhonePe', 'Razorpay', 'PayU', 'Stripe'];
        const statuses = ['success', 'pending', 'failed', 'cancelled'];
        const paymentModes = ['upi', 'card', 'netbanking', 'wallet'];
        const studentNames = ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson', 'David Brown'];
        const studentEmails = ['john@student.com', 'jane@student.com', 'mike@student.com', 'sarah@student.com', 'david@student.com'];

        for (let i = 0; i < 50; i++) {
            const schoolId = new mongoose.Types.ObjectId();
            const trusteeId = users[2]._id; // trustee user
            const gateway = gateways[Math.floor(Math.random() * gateways.length)];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const paymentMode = paymentModes[Math.floor(Math.random() * paymentModes.length)];
            const studentName = studentNames[Math.floor(Math.random() * studentNames.length)];
            const studentEmail = studentEmails[Math.floor(Math.random() * studentEmails.length)];
            const orderAmount = Math.floor(Math.random() * 10000) + 1000; // 1000 to 11000
            const transactionAmount = orderAmount + Math.floor(Math.random() * 200); // Add some fees

            const order = new Order({
                school_id,
                trustee_id,
                student_info: {
                    name: studentName,
                    id: `STU${String(i + 1).padStart(3, '0')}`,
                    email: studentEmail
                },
                gateway_name: gateway,
                custom_order_id: `ORDER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
            });

            orders.push(order);
        }

        // Save orders
        const savedOrders = await Order.insertMany(orders);
        console.log('Created dummy orders');

        // Create order statuses
        for (let i = 0; i < savedOrders.length; i++) {
            const order = savedOrders[i];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const paymentMode = paymentModes[Math.floor(Math.random() * paymentModes.length)];
            const orderAmount = Math.floor(Math.random() * 10000) + 1000;
            const transactionAmount = orderAmount + Math.floor(Math.random() * 200);

            const orderStatus = new OrderStatus({
                collect_id: order._id,
                order_amount: orderAmount,
                transaction_amount: transactionAmount,
                payment_mode: paymentMode,
                payment_details: status === 'success' ? 'Payment successful' : 'Payment pending',
                bank_reference: `BANK${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
                payment_message: status === 'success' ? 'Payment completed successfully' : 'Payment is being processed',
                status,
                error_message: status === 'failed' ? 'Payment failed due to insufficient funds' : 'NA',
                payment_time: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)) // Random date within last 30 days
            });

            orderStatuses.push(orderStatus);
        }

        await OrderStatus.insertMany(orderStatuses);
        console.log('Created dummy order statuses');

        console.log('✅ Database seeded successfully!');
        console.log(`Created ${users.length} users`);
        console.log(`Created ${savedOrders.length} orders`);
        console.log(`Created ${orderStatuses.length} order statuses`);

        // Display login credentials
        console.log('\n🔑 Test Login Credentials:');
        console.log('Admin: admin@school.com / password123');
        console.log('School Admin: school@test.com / password123');
        console.log('Trustee: trustee1@test.com / password123');

    } catch (error) {
        console.error('Seeding error:', error);
    } finally {
        mongoose.connection.close();
    }
};

// Run seeding
connectDB().then(() => {
    seedData();
});
