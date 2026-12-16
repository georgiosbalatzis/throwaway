import { createReadStream } from 'node:fs'
import { access, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: { port: { type: 'string', default: '3000' }, base: { type: 'string', default: '' } },
})
const port = Number(values.port)
const basePath = values.base.replace(/\/+$/, '')
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid --port')
if (basePath && !/^(?:\/[\w-]+)+$/.test(basePath)) throw new Error('Invalid --base')

const root = fileURLToPath(new URL('../out', import.meta.url))
const notFound = resolve(root, '404.html')
await access(resolve(root, 'index.html'))

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

async function fileStats(path) {
  try {
    return await stat(path)
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return undefined
    throw error
  }
}

async function sendFile(request, response, path, status, info) {
  response.writeHead(status, {
    'Content-Type': contentTypes[extname(path)] ?? 'application/octet-stream',
    'Content-Length': info.size,
  })
  if (request.method === 'HEAD') response.end()
  else await pipeline(createReadStream(path), response)
}

async function serve(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }

  const url = new URL(request.url, 'http://localhost')
  if (url.pathname === basePath || url.pathname.startsWith(`${basePath}/`)) {
    const relativePath = decodeURIComponent(url.pathname.slice(basePath.length))
    const target = resolve(root, `.${relativePath || '/'}`)
    if (target === root || target.startsWith(`${root}${sep}`)) {
      const info = await fileStats(target)
      if (info?.isFile() && !url.pathname.endsWith('/')) {
        return sendFile(request, response, target, 200, info)
      }
      if (info?.isDirectory()) {
        const index = resolve(target, 'index.html')
        const indexInfo = await fileStats(index)
        if (indexInfo?.isFile()) {
          if (!url.pathname.endsWith('/')) {
            const location = `/${url.pathname.replace(/^\/+/, '')}/${url.search}`
            response.writeHead(308, { Location: location }).end()
            return
          }
          return sendFile(request, response, index, 200, indexInfo)
        }
      }
    }
  }

  const fallback = await fileStats(notFound)
  if (fallback?.isFile()) return sendFile(request, response, notFound, 404, fallback)
  response.writeHead(404).end()
}

createServer((request, response) => {
  serve(request, response).catch((error) => {
    if (response.destroyed) return
    if (response.headersSent) response.destroy()
    else response.writeHead(error instanceof URIError ? 400 : 500).end()
  })
}).listen(port, 'localhost', () => {
  console.log(`Serving out/ at http://localhost:${port}${basePath}/`)
})
