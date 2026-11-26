// One-time migration helper: loads the old lowdb data.json file into MongoDB.
//
// Usage (from React_project/backend):
//   node src/db/seed.js
//
// Set MONGODB_URI first if not using the default local instance.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./db.js";
import User from "../models/User.js";
import Product from "../models/Product.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataFile = path.join(__dirname, "data.json");

async function seed() {
  await connectDB();

  const raw = fs.readFileSync(dataFile, "utf-8");
  const data = JSON.parse(raw);

  for (const user of data.users || []) {
    await User.findOneAndUpdate({ id: user.id }, user, { upsert: true, new: true });
  }
  console.log(`Seeded ${data.users?.length || 0} users.`);

  for (const product of data.products || []) {
    await Product.findOneAndUpdate({ id: product.id }, product, { upsert: true, new: true });
  }
  console.log(`Seeded ${data.products?.length || 0} products.`);

  process.exit(0);
}

seed().catch((error) => {
  console.log("Seed error:", error.message);
  process.exit(1);
});
