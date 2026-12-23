import mongoose from "mongoose";
import { createCatalogSchema } from "./catalogSchema.js";

export const Application = mongoose.model("Application", createCatalogSchema());
