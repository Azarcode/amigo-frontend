/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { dev }) => {
    if (dev) {
      // Disable persistent disk caching in dev to prevent Windows file locking issues on 0.pack.gz
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;
