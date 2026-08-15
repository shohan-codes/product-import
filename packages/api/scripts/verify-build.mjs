import { readdir, stat } from "node:fs/promises"
import { extname, relative, resolve } from "node:path"

const root = resolve(import.meta.dirname, "..")
const sourceRoot = resolve(root, "src")
const outputRoot = resolve(root, "dist")

const ignoredSuffixes = [".test.ts", ".spec.ts", ".type-test.ts"]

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
    return extname(path) === ".ts" && !ignoredSuffixes.some((suffix) => path.endsWith(suffix))
}

function outputBase(sourcePath) {
    const path = relative(sourceRoot, sourcePath)
    return resolve(outputRoot, path.replace(/\.ts$/, ""))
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

for (const sourcePath of sourceModules) {
    const base = outputBase(sourcePath)
    const jsPath = `${base}.js`
    const declarationPath = `${base}.d.ts`

    if (!(await exists(jsPath))) missing.push(relative(root, jsPath))
    if (!(await exists(declarationPath))) missing.push(relative(root, declarationPath))
}

if (missing.length) {
    console.error(`Missing build outputs:\n${missing.map((path) => `- ${path}`).join("\n")}`)
    process.exit(1)
}

console.log(`Verified ${sourceModules.length} @workspace/api modules.`)
