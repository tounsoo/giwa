import { fileURLToPath } from "node:url";

const EXAMPLES_DIR = fileURLToPath(new URL("../../src/examples", import.meta.url));
const GIWA_DIST_INDEX = fileURLToPath(new URL("../../dist/index.mjs", import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  experimental: {
    externalDir: true,
  },
  transpilePackages: ["@tounsoo/giwa"],
  webpack: (config, { webpack }) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@giwa-examples": EXAMPLES_DIR,
    };
    // Route relative `../index` imports inside shared `src/examples/*.tsx` to the built
    // `@tounsoo/giwa` dist bundle so pages and live examples share one GiwaProvider React Context.
    config.plugins.push(
      new webpack.NormalModuleReplacementPlugin(/^\.\.\/index$/, (resource) => {
        if (typeof resource.context === "string" && resource.context.startsWith(EXAMPLES_DIR)) {
          resource.request = GIWA_DIST_INDEX;
        }
      }),
    );
    return config;
  },
};

export default nextConfig;
