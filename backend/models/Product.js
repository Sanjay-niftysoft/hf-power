import mongoose from "mongoose";
import { createCatalogSchema } from "./catalogSchema.js";

export const Product = mongoose.model("Product", createCatalogSchema());
