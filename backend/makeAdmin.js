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

const makeAdmin = async () => {
  try {
    console.log('Making user an admin...');

    // Find user by email (you can change this email)
    const user = await User.findOne({ email: 'parmarutkarshparmar777@gmail.com' });

    if (!user) {
      console.log('User not found. Please check the email address.');
      return;
    }

    user.isAdmin = true;
    await user.save();

    console.log(`User ${user.name} (${user.email}) is now an admin!`);
    console.log('You can now access the admin panel at /admin');

  } catch (error) {
    console.error('Error making user admin:', error.message);
  } finally {
    mongoose.connection.close();
  }
};

connectDB().then(() => {
  makeAdmin();
});

connectDB().then(() => {
  makeAdmin();
});