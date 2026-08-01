import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // /* config options here */domains:['unplash.com', 'images.unsplash.com', 'picsum.photos', 'loremflickr.com', 'placeimg.com'],
  reactStrictMode: false,
  allowedDevOrigins: [
        '*.local-origin.dev', // Example: wildcard for subdomains
        'local-origin-dev.com', // Example: specific local origin
        'localhost:3000', // Example: localhost with port
        '192.168.1.39', // Example: local network IP with port
  ],
};

export default nextConfig;
