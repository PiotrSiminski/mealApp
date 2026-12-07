import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const distPath = join(process.cwd(), 'dist')
const assetPath = join(distPath, 'assets')
const assets = readdirSync(assetPath)
const jsFile = assets.find((name) => name.endsWith('.js'))
const cssFile = assets.find((name) => name.endsWith('.css'))

if (!jsFile || !cssFile) {
  throw new Error('Build assets were not found.')
}

const js = readFileSync(join(assetPath, jsFile), 'utf8').replace(/<\/script/gi, '<\\/script')
const css = readFileSync(join(assetPath, cssFile), 'utf8').replace(/<\/style/gi, '<\\/style')

let html = readFileSync(join(distPath, 'index.html'), 'utf8')
html = html.replace(
  /<script type="module"[^>]*src="[^"]+"[^>]*><\/script>/,
  () => `<script type="module">${js}</script>`,
)
html = html.replace(
  /<link rel="stylesheet"[^>]*href="[^"]+"[^>]*>/,
  () => `<style>${css}</style>`,
)
html = html
  .replace(/<link rel="manifest"[^>]*>\s*/, '')
  .replace(/<link rel="icon"[^>]*>\s*/, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>\s*/, '')
  .replace(/<link rel="preconnect"[^>]*>\s*/g, '')
  .replace(/<link[^>]*fonts\.googleapis\.com[^>]*>\s*/, '')

const outputPath = join(process.cwd(), 'posilki.html')
writeFileSync(outputPath, html)
console.log(outputPath)
