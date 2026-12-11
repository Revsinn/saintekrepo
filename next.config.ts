import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingExcludes: {
    "*": [
      "./storage/uploads/**/*",
      "./prisma/sample-pdfs/**/*",
      "./database/**/*",
    ],
  },
};

export default nextConfig;
