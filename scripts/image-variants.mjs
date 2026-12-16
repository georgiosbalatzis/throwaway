import { execFileSync } from 'node:child_process'
import { readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { deviceSizes, imageSizes } from './image-widths.mjs'

const root = fileURLToPath(new URL('../public/', import.meta.url))
const manifestPath = fileURLToPath(new URL('../src/image-variants.json', import.meta.url))
const widths = [...imageSizes, ...deviceSizes]
const manifest = {}

async function sameFile(path, contents) {
  const existing = await readFile(path).catch((error) => {
    if (error.code !== 'ENOENT') throw error
  })
  return existing?.equals(contents)
}

for (const path of (await readdir(join(root, 'images'), { recursive: true })).sort()) {
  if (!path.endsWith('.webp') || /-w\d+\.webp$/.test(path)) continue
  const source = join(root, 'images', path)
  const { width } = await sharp(source).metadata()
  const variants = widths.filter((size) => size < width)
  manifest[`/images/${path}`] = variants

  for (const size of variants) {
    const target = source.replace(/\.webp$/, `-w${size}.webp`)
    const temporary = `${target}.${process.pid}.tmp`
    try {
      execFileSync('cwebp', ['-quiet', '-q', '78', '-resize', String(size), '0', source, '-o', temporary])
      if (!(await sameFile(target, await readFile(temporary)))) await rename(temporary, target)
    } finally {
      await rm(temporary, { force: true })
    }
  }
}

const contents = Buffer.from(`{\n${Object.entries(manifest)
  .map(([path, variants]) => `  ${JSON.stringify(path)}: ${JSON.stringify(variants)}`)
  .join(',\n')}\n}\n`)
if (!(await sameFile(manifestPath, contents))) await writeFile(manifestPath, contents)
