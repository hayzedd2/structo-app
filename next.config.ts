import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The mock generator parses code with the TypeScript compiler and a WASM
  // tree-sitter grammar; both need to stay outside the server bundle and ship
  // their runtime files.
  serverExternalPackages: ["web-tree-sitter", "typescript"],
  outputFileTracingIncludes: {
    "/api/send-mock": [
      "./node_modules/web-tree-sitter/tree-sitter.wasm",
      "./lib/structo/parsers/go/wasm/tree-sitter-go.wasm",
    ],
  },
};

export default nextConfig;
