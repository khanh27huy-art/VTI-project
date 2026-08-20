const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error(
      "Thiếu MONGODB_URI. Hãy tạo file backend/.env và khai báo chuỗi kết nối MongoDB."
    );
  }

  try {
    await mongoose.connect(mongoUri);

    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  } catch (error) {
    console.error("MongoDB error:", error.message);
    throw error;
  }
};

module.exports = connectDB;
