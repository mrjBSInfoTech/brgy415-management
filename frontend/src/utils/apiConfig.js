const rawApiUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000/api")
  .trim()
  .replace(/\/+$/, "");

export const API_BASE_URL = rawApiUrl.endsWith("/api")
  ? rawApiUrl
  : `${rawApiUrl}/api`;

export const BACKEND_BASE_URL = API_BASE_URL.replace(/\/api$/, "");

export const getUploadUrl = (folder, filename) =>
  `${BACKEND_BASE_URL}/uploads/${folder}/${encodeURIComponent(filename)}`;

export const NO_IMAGE_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'%3E%3Crect width='300' height='200' fill='%23e2e8f0'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial,sans-serif' font-size='16' fill='%2364748b'%3ENo Image%3C/text%3E%3C/svg%3E";

export const handleImageError = (event) => {
  const img = event.currentTarget;
  if (!img || img.dataset.fallbackApplied === "true") return;
  img.dataset.fallbackApplied = "true";
  img.src = NO_IMAGE_PLACEHOLDER;
};
