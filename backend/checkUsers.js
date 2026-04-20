import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/userModel.js';

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/xbeat');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const checkUsers = async () => {
  try {
    console.log('Checking users...');

    const users = await User.find({}).select('name email isAdmin');

    console.log('Users found:');
    users.forEach(user => {
      console.log(`- ${user.name} (${user.email}): Admin = ${user.isAdmin}`);
    });

  } catch (error) {
    console.error('Error checking users:', error.message);
  } finally {
    mongoose.connection.close();
  }
};

connectDB().then(() => {
  checkUsers();
});