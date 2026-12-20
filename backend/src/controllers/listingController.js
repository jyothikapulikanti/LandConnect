import { z } from "zod";
import Listing from "../models/Listing.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const listingSchema = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(20).max(3000),
  price: z.coerce.number().positive(),
  area: z.coerce.number().positive(),
  areaUnit: z.enum(["sqft", "sqyd", "acre"]).default("sqyd"),
  propertyType: z.enum(["RESIDENTIAL", "AGRICULTURAL", "COMMERCIAL", "INDUSTRIAL"]).default("RESIDENTIAL"),
  location: z.object({
    address: z.string().trim().min(3).max(250),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),
    coordinates: z.array(z.coerce.number()).length(2).optional()
  }),
  images: z.array(z.string().url()).max(10).default([])
});

export const listListings = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 20));
  const filter = { status: "ACTIVE" };
  if (req.query.city) filter["location.city"] = new RegExp(String(req.query.city).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  if (req.query.q) {
    const safe = String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ title: new RegExp(safe, "i") }, { description: new RegExp(safe, "i") }, { "location.city": new RegExp(safe, "i") }];
  }
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
  }
  const [listings, total] = await Promise.all([
    Listing.find(filter).populate("owner", "name role avatarUrl").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Listing.countDocuments(filter)
  ]);
  res.json({ listings, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const getListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate("owner", "name role avatarUrl");
  if (!listing || listing.status === "DRAFT") return res.status(404).json({ message: "Listing not found" });
  res.json({ listing });
});

export const myListings = asyncHandler(async (req, res) => {
  const listings = await Listing.find({ owner: req.user._id }).sort({ updatedAt: -1 });
  res.json({ listings });
});

export const createListing = asyncHandler(async (req, res) => {
  const parsed = listingSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid listing details", errors: parsed.error.flatten() });
  const listing = await Listing.create({ ...parsed.data, owner: req.user._id });
  res.status(201).json({ listing });
});

export const updateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: "Listing not found" });
  if (String(listing.owner) !== String(req.user._id)) return res.status(403).json({ message: "You can only edit your own listings" });
  const parsed = listingSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid listing details", errors: parsed.error.flatten() });
  Object.assign(listing, parsed.data);
  await listing.save();
  res.json({ listing });
});

export const deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: "Listing not found" });
  if (String(listing.owner) !== String(req.user._id)) return res.status(403).json({ message: "You can only delete your own listings" });
  await listing.deleteOne();
  res.json({ message: "Listing deleted" });
});
