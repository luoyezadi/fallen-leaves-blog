import { createHash } from 'node:crypto'
import { getCollection, type CollectionEntry } from 'astro:content'

export type Post = CollectionEntry<'posts'>

export function url(path = '') {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path
}

export function postUrl(post: Post) {
  return url('posts/' + post.id.split('/').map(encodeURIComponent).join('/') + '/')
}

export function topicId(name: string) {
  const readable = name.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '')
  const hash = createHash('sha256').update(name).digest('hex').slice(0, 10)
  return (readable ? readable + '-' : '') + hash
}

export function topicUrl(kind: string, name: string) {
  return url('topics/' + kind + '/' + encodeURIComponent(topicId(name)) + '/')
}

export async function publishedPosts() {
  const posts = await getCollection('posts', ({ data }) => !data.draft)
  return posts.sort((a, b) => b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id))
}

export function groupTopics(posts: Post[], kind: 'categories' | 'tags') {
  const groups = new Map<string, Post[]>()
  for (const post of posts) {
    for (const name of new Set(post.data[kind])) {
      const group = groups.get(name) ?? []
      group.push(post)
      groups.set(name, group)
    }
  }
  return Array.from(groups).sort(([a], [b]) => a.localeCompare(b, 'zh-CN'))
}
