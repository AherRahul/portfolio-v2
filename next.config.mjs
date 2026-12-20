import path from 'node:path';
import { fileURLToPath } from 'node:url';

// This folder is the project root. Without this, Next.js guesses the root
// from the highest package-lock.json it finds - there is one in the home
// folder - and treats the whole home folder as the workspace (it warns about
// it on every start).
const projectRoot = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  turbopack: {
    root: projectRoot,
  },
  images: {
    qualities: [75, 80, 95, 100],
  },
  allowedDevOrigins: ['192.168.1.13'],
};

export default nextConfig;
