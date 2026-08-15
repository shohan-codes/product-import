import { defineConfig } from "tsdown"

export default defineConfig({
    entry: [
        "src/**/*.ts",
        "!src/**/*.test.ts",
        "!src/**/*.spec.ts",
        "!src/**/*.type-test.ts",
    ],
    outDir: "dist",
    format: "esm",
    platform: "browser",
    target: "es2022",
    unbundle: true,
    sourcemap: true,
    dts: {
        sourcemap: true,
    },
    deps: {
        neverBundle: true,
    },
})
