import { defineConfig } from "tsdown"

export default defineConfig({
    entry: [
        "src/**/*.ts",
        "src/**/*.tsx",
        "!src/**/*.test.ts",
        "!src/**/*.test.tsx",
        "!src/**/*.spec.ts",
        "!src/**/*.spec.tsx",
        "!src/**/*.type-test.ts",
        "!src/**/*.type-test.tsx",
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
