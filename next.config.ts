import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';

/**
 * Limits what a page can load and where it can send data. Inline scripts stay
 * allowed because Next.js needs them on static pages: a nonce would make every
 * page render on each request.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  // WebAssembly lays out the PDF exports. In development, Next.js needs eval
  // and Vercel Analytics loads its debug script from another host.
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${
    isDev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ''
  }`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  // The PDF library starts a worker from a blob and loads its WebAssembly
  // from a data: address
  "worker-src 'self' blob:",
  "connect-src 'self' data: https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

const config = {
  reactStrictMode: true,
  experimental: {
    typedRoutes: false,
  },
  // Optimizaciones PWA
  compress: true,
  poweredByHeader: false,

  // Headers para PWA
  async headers() {
    return [
      {
        source: '/manifest.json',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/manifest+json',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, must-revalidate',
          },
          {
            key: 'Service-Worker-Allowed',
            value: '/',
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy,
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },

  webpack: (config, { isServer }) => {
    // Configuración para manejar mejor los módulos de Firebase
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }

    return config;
  },
} satisfies NextConfig;

export default config;
