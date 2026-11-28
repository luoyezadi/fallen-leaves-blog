import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { parse } from 'parse5'
import { parse as parseYaml } from 'yaml'

const dist = resolve('dist')
const base = '/' + (process.env.BLOG_BASE_PATH || '').split('/').filter(Boolean).join('/')
const sitePath = base === '/' ? '' : base
const origin = process.env.BLOG_ORIGIN || 'https://luoyezadi.github.io'

function filesUnder(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? filesUnder(path) : [path]
  })
}

function visit(node, callback) {
  callback(node)
  for (const child of node.childNodes ?? []) visit(child, callback)
}

const sources = filesUnder('content/posts').filter(path => path.endsWith('.md'))
const published = sources.filter(path => {
  const source = readFileSync(path, 'utf8')
  const header = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  assert.ok(header, `Missing YAML front matter: ${path}`)
  return parseYaml(header[1]).draft !== true
})

for (const path of ['index.html', 'archive/index.html', 'topics/index.html', 'blog.css']) {
  assert.ok(existsSync(join(dist, path)), `Missing output: ${path}`)
}
const renderedPosts = existsSync(join(dist, 'posts'))
  ? filesUnder(join(dist, 'posts')).filter(path => path.endsWith('/index.html'))
  : []
assert.equal(renderedPosts.length, published.length, 'There should be one rendered page per published post')

const htmlFiles = filesUnder(dist).filter(path => path.endsWith('.html'))
let internalLinks = 0
for (const file of htmlFiles) {
  const pagePath = relative(dist, file).replace(/(^|\/)index\.html$/, '$1')
  const pageUrl = new URL(sitePath + '/' + pagePath, origin)
  const doc = parse(readFileSync(file, 'utf8'))
  visit(doc, node => {
    assert.ok(node.tagName !== 'script' && node.tagName !== 'iframe', `Unexpected executable markup: ${file}`)
    for (const { name, value } of node.attrs ?? []) {
      if (name !== 'href' && name !== 'src') continue
      if (!value || value.startsWith('#')) continue
      const target = new URL(value, pageUrl)
      if (target.origin !== origin) continue
      assert.ok(target.pathname.startsWith(sitePath + '/'), `Link escapes site path in ${file}: ${value}`)
      const local = join(dist, decodeURIComponent(target.pathname.slice(sitePath.length)))
      assert.ok(existsSync(local), `Broken link in ${file}: ${value}`)
      if (statSync(local).isDirectory()) {
        assert.ok(existsSync(join(local, 'index.html')), `Missing index in ${file}: ${value}`)
      }
      internalLinks++
    }
  })
}
console.log(`Checked ${sources.length} Markdown files, ${published.length} published posts, ${htmlFiles.length} HTML pages, and ${internalLinks} internal links.`)
