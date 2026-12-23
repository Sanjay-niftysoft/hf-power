import mongoose from "mongoose";

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

export const Counter = mongoose.model("Counter", counterSchema);

export async function getNextEnquiryId() {
  const counter = await Counter.findByIdAndUpdate(
    "enquiry",
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `HF-ENQ-${String(counter.seq).padStart(5, "0")}`;
}
