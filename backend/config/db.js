import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  }
};
// const connection = mysql.createConnection({
//   host : "localhost",
//   user : "root" ,
//   database : "delta_app",
//   password : "mysql@123"
// })
export default connectDB;
