/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@arcgis/core"],
  eslint: {
    // Lint is run separately in CI; don't block local `next build`.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
