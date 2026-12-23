import mongoose from "mongoose";

export async function connectDatabase() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/hf_power_admin";
  await mongoose.connect(uri);
  console.log("MongoDB connected:", mongoose.connection.name);
}
