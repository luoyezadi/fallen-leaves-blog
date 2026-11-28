import { unified } from '@astrojs/markdown-remark'
import { defineConfig } from 'astro/config'
import rehypeSanitize from 'rehype-sanitize'

const base = process.env.BLOG_BASE_PATH || '/'
const origin = process.env.BLOG_ORIGIN || 'https://luoyezadi.github.io'

export default defineConfig({
  site: origin,
  base,
  trailingSlash: 'always',
  markdown: {
    processor: unified({ rehypePlugins: [rehypeSanitize, prefixMediaUrls] }),
  },
})

function prefixMediaUrls() {
  const prefix = base.replace(/\/$/, '')
  return function rewrite(node) {
    if (node.type === 'element') {
      for (const attribute of ['src', 'href']) {
        const value = node.properties[attribute]
        if (typeof value === 'string' && value.startsWith('/media/')) {
          node.properties[attribute] = prefix + value
        }
      }
    }
    node.children?.forEach(rewrite)
  }
}
