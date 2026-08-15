import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative } from "node:path"

const root = new URL("..", import.meta.url).pathname
const files = []
for (const dir of ["app", "features"]) walk(join(root, dir))

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name)
    if (statSync(file).isDirectory()) walk(file)
    else if (/\.(ts|tsx)$/.test(name)) files.push(file)
  }
}

const sources = files.map((file) => ({
  file,
  path: relative(root, file),
  source: readFileSync(file, "utf8"),
}))

for (const { path, source } of sources) {
  for (const forbidden of ["useQuery(", "useMutation(", "useQueryClient(", "queryFn:"]) {
    if (source.includes(forbidden)) {
      throw new Error(`Manual API/query layer found in ${path}: ${forbidden}`)
    }
  }

  const isFeatureApiBoundary = /^features\/[^/]+\/api\.ts$/.test(path)
  if (!isFeatureApiBoundary && source.includes('from "@workspace/api"')) {
    throw new Error(`Direct @workspace/api import outside feature API boundary: ${path}`)
  }
}

const boundarySource = sources
  .filter(({ path }) => /^features\/[^/]+\/api\.ts$/.test(path))
  .map(({ source }) => source)
  .join("\n")

for (const required of [
  "useProductsList",
  "useImportsHistory",
  "useImportsGet",
  "useImportsFailures",
  "useImportsPreview",
  "useImportsStart",
  "useImportsRetryOne",
  "useImportsRetryAll",
]) {
  if (!boundarySource.includes(required)) {
    throw new Error(`Generated API hook missing from a feature API boundary: ${required}`)
  }
}

console.log("apps/web uses generated API hooks through feature API boundaries")
