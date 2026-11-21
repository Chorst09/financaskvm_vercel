
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  distDir: process.env.TENANCY_TEST_ISOLATED === '1' ? '.next-tenancy-tests' : '.next',
  outputFileTracingIncludes: {
    '/api/auth/*': ['./prisma/tenant/migrations/**/*.sql'],
    '/api/admin/families': ['./prisma/tenant/migrations/**/*.sql'],
  },
  typescript: {
    // npm run build performs mandatory typegen + tsc in tools/build-checked.mjs.
    // A direct next build still checks types unless that wrapper has passed.
    ignoreBuildErrors: process.env.FINANCAS_TYPECHECK_PASSED === '1',
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          // Headers permissivos necessários para o KVM (acesso por IP)
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'unsafe-none',
          },
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'unsafe-none',
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'media.istockphoto.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

module.exports = nextConfig;
