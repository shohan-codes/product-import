import { execFileSync } from "node:child_process"
import { readdir, readFile, stat } from "node:fs/promises"
import { extname, relative, resolve } from "node:path"

const root = resolve(import.meta.dirname, "..")
const sourceRoot = resolve(root, "src")
const outputRoot = resolve(root, "dist")

const ignoredSuffixes = [
    ".test.ts",
    ".test.tsx",
    ".spec.ts",
    ".spec.tsx",
    ".type-test.ts",
    ".type-test.tsx",
]

async function filesIn(directory) {
    const entries = await readdir(directory, { withFileTypes: true })
    const files = await Promise.all(
        entries.map((entry) => {
            const path = resolve(directory, entry.name)
            return entry.isDirectory() ? filesIn(path) : path
        }),
    )
    return files.flat()
}

function isSourceModule(path) {
    return [".ts", ".tsx"].includes(extname(path)) &&
        !ignoredSuffixes.some((suffix) => path.endsWith(suffix))
}

function outputBase(sourcePath) {
    const path = relative(sourceRoot, sourcePath)
    return resolve(outputRoot, path.replace(/\.tsx?$/, ""))
}

async function exists(path) {
    try {
        await stat(path)
        return true
    } catch {
        return false
    }
}

const sourceModules = (await filesIn(sourceRoot)).filter(isSourceModule)
const missing = []
const lostClientDirectives = []
const invalidJavaScript = []
const selfImports = []
const extensionlessRelativeImports = []

for (const sourcePath of sourceModules) {
    const base = outputBase(sourcePath)
    const jsPath = `${base}.js`
    const declarationPath = `${base}.d.ts`

    if (!(await exists(jsPath))) missing.push(relative(root, jsPath))
    if (!(await exists(declarationPath))) missing.push(relative(root, declarationPath))

    if (!(await exists(jsPath))) continue

    const output = await readFile(jsPath, "utf8")
    const outputPath = relative(root, jsPath)

    try {
        execFileSync(process.execPath, ["--check", jsPath], { stdio: "ignore" })
    } catch {
        invalidJavaScript.push(outputPath)
    }

    if (/from\s+["']@workspace\/react(?:\/|["'])/.test(output)) {
        selfImports.push(outputPath)
    }

    for (const match of output.matchAll(/(?:from\s*|import\s*\()\s*["'](\.{1,2}\/[^"']+)["']/g)) {
        const specifier = match[1].split(/[?#]/, 1)[0]
        if (!extname(specifier)) extensionlessRelativeImports.push(`${outputPath}: ${match[1]}`)
    }

    const source = await readFile(sourcePath, "utf8")
    if (/^\s*["']use client["'];?/m.test(source) && !/^\s*["']use client["'];?/m.test(output)) {
        lostClientDirectives.push(outputPath)
    }
}

if (missing.length || lostClientDirectives.length || invalidJavaScript.length || selfImports.length || extensionlessRelativeImports.length) {
    if (missing.length) {
        console.error(`Missing build outputs:\n${missing.map((path) => `- ${path}`).join("\n")}`)
    }
    if (lostClientDirectives.length) {
        console.error(
            `Lost use-client directives:\n${lostClientDirectives.map((path) => `- ${path}`).join("\n")}`,
        )
    }
    if (invalidJavaScript.length) {
        console.error(
            `Invalid compiled JavaScript (for example, untransformed JSX):\n${invalidJavaScript.map((path) => `- ${path}`).join("\n")}`,
        )
    }
    if (selfImports.length) {
        console.error(
            `Compiled modules still self-import @workspace/react instead of relative dist files:\n${selfImports.map((path) => `- ${path}`).join("\n")}`,
        )
    }
    if (extensionlessRelativeImports.length) {
        console.error(
            `Compiled ESM has relative imports without file extensions:\n${extensionlessRelativeImports.map((path) => `- ${path}`).join("\n")}`,
        )
    }
    process.exit(1)
}

console.log(`Verified ${sourceModules.length} @workspace/react modules.`)
