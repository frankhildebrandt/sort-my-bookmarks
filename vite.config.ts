import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)));
const OUT_DIR = "dist";
const DIST_ROOT = process.env.EXTENSION_DIST_ROOT ?? OUT_DIR;

function parseManifestVersion(version: string | undefined): string | undefined {
  if (!version) {
    return undefined;
  }

  const normalized = version.trim().replace(/^v/i, "");
  const numeric = normalized.match(/\d+/g);
  if (!numeric?.length) {
    return undefined;
  }

  return numeric.slice(0, 4).join(".");
}

function extensionManifestPlugin(): Plugin {
  return {
    name: "extension-manifest-plugin",
    async closeBundle() {
      const target = process.env.VITE_BROWSER_TARGET === "firefox" ? "firefox" : "chrome";
      const templatePath = resolve(ROOT, "src", "manifest", `manifest.${target}.json`);
      const outputDir = resolve(ROOT, DIST_ROOT, target);
      const outputPath = resolve(outputDir, "manifest.json");
      const manifest = JSON.parse(await readFile(templatePath, "utf8")) as Record<string, unknown>;
      const manifestVersion = parseManifestVersion(process.env.EXTENSION_VERSION);
      const manifestVersionName = process.env.EXTENSION_VERSION_NAME?.trim();

      if (manifestVersion) {
        manifest.version = manifestVersion;
      }

      if (manifestVersionName) {
        manifest.version_name = manifestVersionName;
      }

      await mkdir(resolve(outputDir, "icons"), { recursive: true });
      await writeFile(outputPath, JSON.stringify(manifest, null, 2), "utf8");
      await Promise.all(
        [16, 32, 48, 128].map((size) =>
          copyFile(
            resolve(ROOT, "src", "assets", `icon-${size}.svg`),
            resolve(outputDir, "icons", `icon-${size}.svg`),
          ),
        ),
      );
    },
  };
}

export default defineConfig(({ mode }) => {
  const target = mode === "firefox" ? "firefox" : "chrome";
  process.env.VITE_BROWSER_TARGET = target;

  return {
    plugins: [react(), extensionManifestPlugin()],
    publicDir: false,
    build: {
      outDir: resolve(ROOT, DIST_ROOT, target),
      emptyOutDir: true,
      sourcemap: true,
      rollupOptions: {
        input: {
          options: resolve(ROOT, "options.html"),
          popup: resolve(ROOT, "popup.html"),
          background: resolve(ROOT, "src", "background", "index.ts"),
          content: resolve(ROOT, "src", "content", "index.ts"),
        },
        output: {
          entryFileNames: "[name].js",
          chunkFileNames: "chunks/[name]-[hash].js",
          assetFileNames: "assets/[name]-[hash][extname]",
        },
      },
    },
    define: {
      __BROWSER_TARGET__: JSON.stringify(target),
    },
  };
});
