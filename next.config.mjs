/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
