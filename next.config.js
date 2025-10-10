/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['pdfkit']
  },
  images: {
    domains: ['localhost', 'supabase.co']
  },
  // Add stability configurations
  swcMinify: true,
  compress: true,
  poweredByHeader: false,
  generateEtags: false,
  // Disable problematic features that cause refresh issues
  reactStrictMode: false,
  // Optimize for development
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      }
    }
    return config
  }
}

module.exports = nextConfig









