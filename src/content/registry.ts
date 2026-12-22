import type { MDXContent } from 'mdx/types'
import type { Chapter, ChapterMeta, Topic, TopicMeta } from './types'

const chapterFiles = import.meta.glob<ChapterMeta>('./chapters/*/chapter.ts', { eager: true, import: 'default' })
const metaFiles = import.meta.glob<TopicMeta>('./chapters/*/*/meta.ts', { eager: true, import: 'default' })
const contentFiles = import.meta.glob<MDXContent>('./chapters/*/*/content.mdx', { import: 'default' })
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const isSlug = (value: unknown): value is string => typeof value === 'string' && slugPattern.test(value)
const isText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0

function validate(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`Registro académico: ${message}`)
}

function compareOrder(a: number[], b: number[]) {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) return a[i] - b[i]
  }
  return a.length - b.length
}

const registered = new Map<string, Chapter>()
const folders = new Map<string, string>()
const chapterNumbers = new Set<number>()

for (const [path, chapter] of Object.entries(chapterFiles)) {
  validate(chapter && isSlug(chapter.id) && isText(chapter.title) && isText(chapter.description), `metadatos incompletos en ${path}`)
  validate(Number.isSafeInteger(chapter.number) && chapter.number > 0, `número inválido en ${path}`)
  validate(!registered.has(chapter.id) && !chapterNumbers.has(chapter.number), `capítulo duplicado en ${path}`)
  registered.set(chapter.id, { ...chapter, topics: [], roots: [] })
  folders.set(chapter.id, path.replace('/chapter.ts', ''))
  chapterNumbers.add(chapter.number)
}

for (const [path, meta] of Object.entries(metaFiles)) {
  validate(meta && isSlug(meta.id) && isSlug(meta.slug) && isText(meta.title) && isText(meta.description), `metadatos incompletos en ${path}`)
  const chapter = registered.get(meta.chapterId)
  validate(chapter && path.startsWith(`${folders.get(meta.chapterId)}/`), `capítulo inexistente o incorrecto en ${path}`)
  validate(Array.isArray(meta.order) && meta.order.length > 1 && meta.order[0] === chapter.number && meta.order.every(n => Number.isSafeInteger(n) && n > 0) && meta.number === meta.order.join('.'), `numeración incoherente en ${path}`)
  validate(!chapter.topics.some(topic => topic.id === meta.id || topic.slug === meta.slug || topic.number === meta.number), `tema duplicado en ${path}`)
  const loadContent = contentFiles[path.replace('/meta.ts', '/content.mdx')]
  validate(loadContent, `falta content.mdx junto a ${path}`)
  chapter.topics.push({ ...meta, loadContent, children: [] })
}

for (const path of Object.keys(contentFiles)) {
  validate(metaFiles[path.replace('/content.mdx', '/meta.ts')], `falta meta.ts junto a ${path}`)
}

export const chapters = [...registered.values()].sort((a, b) => a.number - b.number)

for (const chapter of chapters) {
  validate(chapter.topics.length > 0, `el capítulo ${chapter.id} no tiene temas`)
  chapter.topics.sort((a, b) => compareOrder(a.order, b.order))
  const byId = new Map(chapter.topics.map(topic => [topic.id, topic]))
  for (const topic of chapter.topics) {
    if (topic.parentId) {
      const parent = byId.get(topic.parentId)
      validate(parent && compareOrder(parent.order, topic.order.slice(0, -1)) === 0, `tema padre inexistente o incoherente para ${topic.id}`)
      parent.children.push(topic)
    } else {
      validate(topic.order.length === 2, `falta el tema padre de ${topic.id}`)
      chapter.roots.push(topic)
    }
  }
}

export const chapterPath = (chapter: Chapter, topic?: Topic) =>
  `/capitulos/${chapter.id}${topic ? `#${topic.slug}` : ''}`

export const formatNumber = (number: number) => String(number).padStart(2, '0')

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

const searchEntries = chapters.flatMap(chapter => [
  { chapter, topic: undefined, text: normalize(`${chapter.title} ${chapter.description} capítulo ${chapter.number} ${formatNumber(chapter.number)}`) },
  ...chapter.topics.map(topic => ({
    chapter,
    topic,
    text: normalize([topic.number, topic.title, topic.description, ...(topic.keywords ?? [])].join(' ')),
  })),
])

export function searchContent(query: string) {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean)
  return searchEntries.filter(entry => terms.every(term => entry.text.includes(term)))
}
