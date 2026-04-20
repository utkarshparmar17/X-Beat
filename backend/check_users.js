import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/x-beat')
  .then(async () => {
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const orders = db.collection('orders');
    const users = db.collection('users');

    // Check all orders and their user field
    const allOrders = await orders.find({}).toArray();
    
    console.log('\n📦 ALL ORDERS USER FIELD CHECK:');
    allOrders.forEach((order, idx) => {
      console.log(`Order ${idx + 1} (${order.trackingId}):`, {
        hasUser: !!order.user,
        userId: order.user?.toString() || 'MISSING',
        itemsCount: order.orderItems?.length || 0
      });
    });

    // Get all users
    const allUsers = await users.find({}).toArray();
    console.log('\n👥 ALL USERS:');
    allUsers.forEach((user, idx) => {
      console.log(`User ${idx + 1}:`, {
        id: user._id.toString(),
        name: user.name,
        email: user.email
      });
    });

    // Now test the query
    if (allUsers.length > 0) {
      const firstUserId = allUsers[0]._id;
      console.log('\n🔍 Testing query for first user:', firstUserId.toString());
      
      const userOrders = await orders.find({ user: firstUserId }).toArray();
      console.log('   Found orders:', userOrders.length);
      userOrders.forEach(o => {
        console.log('   -', o.trackingId, `(${o.orderItems?.length || 0} items)`);
      });
    }

    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
  });
