import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Tailwind v4 runs as a Turbopack CSS loader; without this rule the
  // `@import "tailwindcss"` in globals.css emits no utilities at all.
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;