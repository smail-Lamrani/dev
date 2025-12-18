const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not defined in the environment variables.');
}

const connectToDatabase = async () => {
    try {
        await mongoose.connect(MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Connected to MongoDB database successfully.');
    } catch (error) {
        console.error('Error connecting to MongoDB database:', error.message);
        process.exit(1);
    }
};

module.exports = {
    connectToDatabase,
};