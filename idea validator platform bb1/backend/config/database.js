const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing from backend/.env');
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`  MongoDB Atlas  : Connected to ${conn.connection.host}/${conn.connection.name}`);

    mongoose.connection.on('error', (err) => {
      console.error('  MongoDB Atlas  : Connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('  MongoDB Atlas  : Disconnected');
    });

    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('  MongoDB Atlas  : Connection closed');
      process.exit(0);
    });

  } catch (error) {
    console.error('  MongoDB Atlas  : Connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
