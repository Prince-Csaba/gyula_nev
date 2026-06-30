/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable image optimization for Netlify compatibility
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
