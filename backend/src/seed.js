import "./config/env.js";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/db.js";
import User from "./models/User.js";
import Listing from "./models/Listing.js";

const demoUsers = [
  { name: "Aarav Buyer", email: "buyer@landconnect.demo", role: "BUYER" },
  { name: "Meera Seller", email: "seller@landconnect.demo", role: "SELLER" },
  { name: "Urban Acres Broker", email: "broker@landconnect.demo", role: "BROKER" }
];

try {
  await connectDatabase();
  const passwordHash = await bcrypt.hash("LandConnect@123", 12);
  const users = {};
  for (const item of demoUsers) {
    users[item.role] = await User.findOneAndUpdate(
      { email: item.email },
      { $set: { ...item, passwordHash, isActive: true } },
      { upsert: true, new: true, runValidators: true }
    );
  }
  const count = await Listing.countDocuments({ "owner": { $in: [users.SELLER._id, users.BROKER._id] } });
  if (count === 0) {
    await Listing.insertMany([
      {
        owner: users.SELLER._id, title: "East-facing residential plot near ORR",
        description: "Well-positioned residential plot in a developing neighbourhood with road access and nearby daily amenities.",
        price: 4200000, area: 240, areaUnit: "sqyd", propertyType: "RESIDENTIAL",
        location: { address: "Near Outer Ring Road", city: "Hyderabad", state: "Telangana", coordinates: [78.356, 17.385] },
        images: [], status: "ACTIVE"
      },
      {
        owner: users.BROKER._id, title: "Agricultural land with road frontage",
        description: "Open agricultural parcel with road frontage, clear approach and nearby village infrastructure.",
        price: 6800000, area: 2, areaUnit: "acre", propertyType: "AGRICULTURAL",
        location: { address: "Shadnagar Road", city: "Shadnagar", state: "Telangana", coordinates: [78.205, 17.066] },
        images: [], status: "ACTIVE"
      },
      {
        owner: users.SELLER._id, title: "Corner plot in a planned layout",
        description: "Corner residential plot in a planned layout, suitable for a family home or long-term holding.",
        price: 3150000, area: 200, areaUnit: "sqyd", propertyType: "RESIDENTIAL",
        location: { address: "Kompally", city: "Hyderabad", state: "Telangana", coordinates: [78.486, 17.54] },
        images: [], status: "ACTIVE"
      }
    ]);
  }
  console.log("Demo data ready. Accounts:");
  for (const user of demoUsers) console.log(`${user.role}: ${user.email} / LandConnect@123`);
} catch (error) {
  console.error("Seed failed:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
