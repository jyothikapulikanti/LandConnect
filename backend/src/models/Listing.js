import mongoose from "mongoose";

const listingSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 20, maxlength: 3000 },
  price: { type: Number, required: true, min: 1, index: true },
  area: { type: Number, required: true, min: 1 },
  areaUnit: { type: String, enum: ["sqft", "sqyd", "acre"], default: "sqyd" },
  propertyType: { type: String, enum: ["RESIDENTIAL", "AGRICULTURAL", "COMMERCIAL", "INDUSTRIAL"], default: "RESIDENTIAL" },
  location: {
    address: { type: String, required: true },
    city: { type: String, required: true, index: true },
    state: { type: String, required: true },
    coordinates: { type: [Number], validate: v => !v || v.length === 2 }
  },
  images: [{ type: String }],
  status: { type: String, enum: ["ACTIVE", "SOLD", "DRAFT"], default: "ACTIVE", index: true }
}, { timestamps: true });

listingSchema.index({ "location.coordinates": "2dsphere" });
export default mongoose.model("Listing", listingSchema);
