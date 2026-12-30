/* eslint-disable no-undef */
/** @type {import('next').NextConfig} */

const nextConfig = {
  reactStrictMode: false,
  experimental: {
    optimizePackageImports: [
      "@mui/material",
      "@mui/icons-material",
      "@mui/lab",
      "@mui/joy",
      "@mui/x-date-pickers",
    ],
  },
  env: {
    NEXT_PUBLIC_URL_API: (() => process.env.NEXT_PUBLIC_URL_API)(),
    NEXT_PUBLIC_CLIENT_ID_PAYPAL: (() => process.env.NEXT_PUBLIC_CLIENT_ID_PAYPAL)()
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'img.vietqr.io',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'car-rent-api-bi34.onrender.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
