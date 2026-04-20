import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// This script validates the entire data pipeline
async function diagnose() {
  console.log('🔍 COMPLETE E2E DIAGNOSTIC REPORT\n');
  console.log('='.repeat(60));

  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/x-beat');
    console.log('✅ MongoDB Connection: SUCCESS\n');

    const db = mongoose.connection.db;
    const orders = db.collection('orders');
    const users = db.collection('users');

    // 1. Check Users
    const allUsers = await users.find({}).toArray();
    console.log('👥 Users in Database:', allUsers.length);
    allUsers.forEach((user, idx) => {
      console.log(`   ${idx + 1}. ${user.name} (${user.email})`);
      console.log(`      ID: ${user._id}`);
    });

    // 2. Check Orders
    const allOrders = await orders.find({}).toArray();
    console.log('\n📦 Orders in Database:', allOrders.length);
    
    allOrders.forEach((order, idx) => {
      const user = allUsers.find(u => u._id.toString() === order.user?.toString());
      console.log(`\n   Order ${idx + 1}:`);
      console.log(`   - Tracking ID: ${order.trackingId}`);
      console.log(`   - Owner: ${user?.name || 'UNKNOWN USER'}`);
      console.log(`   - Items: ${order.orderItems?.length || 0}`);
      if (order.orderItems?.length > 0) {
        order.orderItems.forEach(item => {
          console.log(`     • ${item.title} (Qty: ${item.qty}, ₹${item.price})`);
        });
      }
      console.log(`   - Status: ${order.isDelivered ? '✅ Delivered' : order.isPaid ? '📦 Shipped' : '⏳ Pending'}`);
    });

    // 3. Validate structure
    console.log('\n' + '='.repeat(60));
    console.log('🔑 DATA VALIDATION:');
    console.log('='.repeat(60));

    let issues = [];

    // Check each order
    allOrders.forEach((order, idx) => {
      if (!order.orderItems) {
        issues.push(`Order ${idx + 1} (${order.trackingId}): Missing orderItems field`);
      } else if (order.orderItems.length === 0) {
        issues.push(`Order ${idx + 1} (${order.trackingId}): orderItems array is empty`);
      }

      if (!order.user) {
        issues.push(`Order ${idx + 1} (${order.trackingId}): Missing user reference`);
      }

      order.orderItems?.forEach((item, itemIdx) => {
        if (!item.title) issues.push(`Order ${idx + 1}, Item ${itemIdx + 1}: Missing title`);
        if (item.qty === undefined) issues.push(`Order ${idx + 1}, Item ${itemIdx + 1}: Missing qty`);
        if (!item.image) issues.push(`Order ${idx + 1}, Item ${itemIdx + 1}: Missing image`);
        if (item.price === undefined) issues.push(`Order ${idx + 1}, Item ${itemIdx + 1}: Missing price`);
      });
    });

    if (issues.length === 0) {
      console.log('✅ All data structures are VALID');
      console.log('✅ All orders have orderItems with complete data');
      console.log('✅ All orders have user references');
      console.log('\n🎉 DATABASE IS COMPLETELY HEALTHY');
    } else {
      console.log('⚠️  ISSUES FOUND:');
      issues.forEach(issue => console.log(`   - ${issue}`));
    }

    // 4. Test queries
    console.log('\n' + '='.repeat(60));
    console.log('🧪 QUERY TESTS:');
    console.log('='.repeat(60));

    if (allUsers.length > 0) {
      const testUserId = allUsers[0]._id;
      const testUserName = allUsers[0].name;
      const userOrders = await orders.find({ user: testUserId }).toArray();
      
      console.log(`\nTest Query: Orders for "${testUserName}"`);
      console.log(`Result: Found ${userOrders.length} orders`);
      if (userOrders.length > 0) {
        console.log(`✅ Query working correctly`);
      } else {
        console.log(`⚠️  Query returned no results`);
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('💡 RECOMMENDATION:');
    console.log('='.repeat(60));
    console.log('\n1. Ensure Frontend User is Logged In As:');
    allUsers.forEach(user => {
      console.log(`   - ${user.name} (${user.email})`);
    });
    console.log('\n2. Check Browser Console (F12) for error messages');
    console.log('3. Verify token is being sent in Authorization header');
    console.log('4. If still not working, the issue is Frontend Auth');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  process.exit(0);
}

diagnose();
