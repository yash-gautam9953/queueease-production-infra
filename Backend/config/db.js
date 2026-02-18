import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.error(`\n📝 If you're using MongoDB Atlas, make sure to:\n`);
    console.error(`   1. Whitelist your IP address in Atlas Security settings`);
    console.error(`   2. Check your connection string is correct`);
    console.error(`   3. Verify database user credentials\n`);
    process.exit(1);
  }
};

export default connectDB;
