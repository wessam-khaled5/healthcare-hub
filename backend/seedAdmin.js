
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './Databases/models/User.js';

mongoose.connect("mongodb://127.0.0.1:27017/Medical_db");

const createAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: "admin@email.com" });

    if (adminExists) {
      console.log("Admin already exists");
      process.exit();
    }

    const hashedPassword = await bcrypt.hash("123456", 10);

    await User.create({
     name: "admin",
      email: "admin@email.com",
      password: hashedPassword,
      role: "admin",
      isApproved: true,
    });

    console.log("Admin created successfully");
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

createAdmin();