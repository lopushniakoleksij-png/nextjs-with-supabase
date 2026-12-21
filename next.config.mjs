/** @type {import('next').NextConfig} */
const nextConfig = {};

// Build-time safety net: previews must not access the production Supabase project.
// This project reference is public, not a credential. The guard supplements (not
// replaces) separate preview/development settings in Vercel and Supabase.
const productionSupabaseHost = "hwyjxkckawewklyrzbpe.supabase.co";
const nonProduction =
  process.env.VERCEL_ENV === "preview" ||
  process.env.NODE_ENV === "development";

if (nonProduction) {
  const suppliedUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!suppliedUrl) {
    throw new Error("Offqira isolation: non-production build requires an isolated Supabase URL");
  }

  let hostname;
  try {
    hostname = new URL(suppliedUrl).hostname.toLowerCase();
  } catch {
    throw new Error("Offqira isolation: invalid Supabase URL for non-production build");
  }

  if (hostname === productionSupabaseHost) {
    throw new Error("Offqira isolation: refusing non-production build against production Supabase");
  }
}

export default nextConfig;
