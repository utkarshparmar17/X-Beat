import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/x-beat')
  .then(async () => {
    console.log('✅ Connected to MongoDB');

    // Get the Order model
    const db = mongoose.connection.db;
    const orders = db.collection('orders');

    // Count total orders
    const count = await orders.countDocuments();
    console.log('\n📊 Total Orders:', count);

    // Get first 5 orders
    const firstOrders = await orders.find({}).limit(5).toArray();
    
    console.log('\n🔍 First 5 Orders Analysis:');
    firstOrders.forEach((order, idx) => {
      console.log(`\n--- Order ${idx + 1} ---`);
      console.log('  Tracking ID:', order.trackingId);
      console.log('  Has orderItems:', !!order.orderItems);
      console.log('  orderItems count:', order.orderItems?.length || 0);
      if (order.orderItems && order.orderItems.length > 0) {
        console.log('  First item:', JSON.stringify(order.orderItems[0], null, 2));
      }
      console.log('  Payment Method:', order.paymentMethod);
      console.log('  Total Price:', order.totalPrice);
      console.log('  Created At:', order.createdAt);
    });

    // Check structure of oldest order with items
    const orderWithItems = await orders.findOne({ orderItems: { $exists: true, $ne: [] } });
    if (orderWithItems) {
      console.log('\n\n✅ Found order WITH orderItems:');
      console.log(JSON.stringify(orderWithItems, null, 2).substring(0, 500));
    } else {
      console.log('\n\n⚠️  NO orders found with orderItems array!');
      console.log('This means orders are being saved WITHOUT orderItems.');
    }

    // Check if any field is missing
    const sampleOrder = await orders.findOne();
    if (sampleOrder) {
      console.log('\n\n📋 Sample Order Fields:');
      console.log(Object.keys(sampleOrder).sort());
    }

    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
  });
