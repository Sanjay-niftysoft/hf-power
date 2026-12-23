import "dotenv/config";
import readline from "node:readline";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { Admin } from "../models/Admin.js";

function promptQuestion(rl, query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

function promptHidden(query) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.stdoutMuted = true;
    rl._writeToOutput = function _writeToOutput(stringToWrite) {
      if (rl.stdoutMuted) rl.output.write("*");
      else rl.output.write(stringToWrite);
    };
    rl.question(query, (value) => {
      rl.close();
      process.stdout.write("\n");
      resolve(value);
    });
  });
}

async function run() {
  const uri =
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/hf_power_admin";
  await mongoose.connect(uri);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const name = (await promptQuestion(rl, "Admin Name: ")).trim();
  const email = (await promptQuestion(rl, "Admin Email: "))
    .trim()
    .toLowerCase();
  rl.close();

  if (!name || !email) {
    console.error("Name and email are required.");
    process.exit(1);
  }

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.error("An admin with this email already exists.");
    process.exit(1);
  }

  const password = await promptHidden("Admin Password (min 12 chars): ");
  if (password.length < 12) {
    console.error("Password must be at least 12 characters.");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await Admin.create({
    name,
    email,
    passwordHash,
    role: "admin",
    isActive: true,
  });

  console.log(`Admin account created for ${email}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Failed to create admin:", err.message);
  process.exit(1);
});
