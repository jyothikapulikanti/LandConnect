export function notFound(_req, res) {
  res.status(404).json({ message: "Route not found" });
}
export function errorHandler(err, _req, res, _next) {
  if (err?.name === "MulterError") return res.status(400).json({ message: err.code === "LIMIT_FILE_SIZE" ? "Image exceeds the upload size limit" : "Invalid image upload" });
  if (err?.message === "Only JPG, PNG and WEBP images are allowed") return res.status(400).json({ message: err.message });
  if (err?.code === 11000) return res.status(409).json({ message: "An account with this email already exists" });
  if (err?.name === "ValidationError") return res.status(400).json({ message: "Validation failed", errors: Object.values(err.errors).map(e => e.message) });
  if (err?.name === "CastError") return res.status(400).json({ message: "Invalid resource identifier" });
  console.error(err);
  const status = Number(err.statusCode) || 500;
  res.status(status).json({ message: status === 500 ? "Internal server error" : err.message });
}
