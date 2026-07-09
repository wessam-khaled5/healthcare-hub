import mongoose from 'mongoose';

const connection = async () => {
    try {
        const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/Medical_db";
        await mongoose.connect(uri);
        console.log("Database connected successfully");
    } catch (err) {
        console.log("Error connecting to database:", err.message);
        throw err;
    }
};

export default connection;