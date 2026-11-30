import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    // Static export: images are pre-sized WebP with explicit srcset/sizes, so next/image adds nothing.
    rules: { "@next/next/no-img-element": "off" },
  },
  {
    // R3F scene code mutates three.js objects imperatively (camera, lights, materials) by design.
    files: ["src/components/three/**"],
    rules: { "react-hooks/immutability": "off" },
  },
  { ignores: [".next/**", "out/**", "node_modules/**", "test-results/**", "playwright-report/**", "asset-baseline/**", "next-env.d.ts"] },
];

export default config;
