import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Pin the tracing root so a stray lockfile higher up the tree does not
  // confuse Next.js about the project root.
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
