import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const require = createRequire(import.meta.url);

// react-scripts finds .env files and paths from the folder it runs in.
process.chdir(fileURLToPath(new URL("..", import.meta.url)));
process.env.NODE_ENV = "production";

const clientEnvironment = () => {
  const { publicUrlOrPath } = require("react-scripts/config/paths");
  const environment = require("react-scripts/config/env");
  const values = environment(publicUrlOrPath.slice(0, -1)).stringified;
  return Object.fromEntries(
    Object.entries(values["process.env"])
      .filter(([, value]) => value !== undefined)
      .map(([name, value]) => [`process.env.${name}`, value]),
  );
};

// Pictures get the same address as in the browser build. react-scripts puts
// small ones into the code instead of a file, so those become data addresses.
const pictures = (builtFiles) => ({
  name: "pictures",
  setup({ onLoad }) {
    onLoad({ filter: /\.(avif|bmp|gif|jpe?g|png|svg|webp)$/ }, async (file) => {
      const url = builtFiles[`static/media/${path.basename(file.path)}`];
      return url
        ? { contents: JSON.stringify(url), loader: "json" }
        : { contents: await readFile(file.path), loader: "dataurl" };
    });
  },
});

// Loads source files of the app in Node, with the same settings as the browser build.
export const load = async (entry, builtFiles = {}) => {
  const folder = await mkdtemp(path.join(tmpdir(), "athena-nexus-"));
  const outfile = path.join(folder, "bundle.cjs");
  try {
    await build({
      entryPoints: [entry],
      outfile,
      bundle: true,
      platform: "node",
      target: "node18",
      format: "cjs",
      jsx: "automatic",
      loader: { ".js": "jsx", ".css": "empty" },
      define: clientEnvironment(),
      plugins: [pictures(builtFiles)],
      logLevel: "warning",
    });
    return require(outfile);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
};
