/** Base URL used for canonical links, OpenGraph, VCF and admin link hints. */
export function getBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_BASE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  // Vercel provides VERCEL_URL automatically, so the project works even if
  // NEXT_PUBLIC_BASE_URL is not set after the first deploy.
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "")}`;

  return "http://localhost:3000";
}
