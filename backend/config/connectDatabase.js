
const mongoose = require('mongoose');

const connectDatabase = async () => {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (mongoose.connection.readyState === 2) {
        await mongoose.connection.asPromise();
        return;
    }

    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
        throw new Error('MONGODB_URI is missing in environment variables');
    }

    await mongoose.connect(mongoURI);

    console.log('MongoDB Connected Successfully');
};

module.exports = connectDatabase;
