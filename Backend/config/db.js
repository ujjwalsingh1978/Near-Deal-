
const dns = require('dns');
const mongoose = require('mongoose');

// Use public DNS servers for MongoDB Atlas SRV lookup
dns.setServers(['8.8.8.8', '1.1.1.1']);

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB Atlas connected successfully');

    } catch (err) {
        console.log('MongoDB connection failed:', err.message);
        process.exit(1);
    }
};

module.exports = connectDB;
