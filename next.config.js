/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: [
    '192.168.1.58',
    'localhost',
    '127.0.0.1',
    '0.0.0.0'
  ],
  // Turbopack configuration
  turbopack: {
    // resolveAlias doesn't support boolean values, so we'll use empty alias for now
    // The backend exclusion will be handled by webpack for production builds
  },
  // Fallback webpack configuration for production builds
  webpack: (config, { dev, isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        dns: false,
      };
    }
    return config;
  },
  // Exclude backend directory from TypeScript checking
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
