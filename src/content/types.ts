import type { MDXContent } from 'mdx/types'

export type Distribution = 'binomial' | 'multinomial' | 'hipergeometrica' | 'poisson'

export interface ChapterMeta {
  id: string
  number: number
  title: string
  description: string
  graphic?: Distribution
}

export interface TopicMeta {
  id: string
  chapterId: string
  parentId?: string
  number: string
  title: string
  slug: string
  order: number[]
  description: string
  keywords?: string[]
  graphic?: Distribution
}

export interface Topic extends TopicMeta {
  loadContent: () => Promise<MDXContent>
  children: Topic[]
}

export interface Chapter extends ChapterMeta {
  topics: Topic[]
  roots: Topic[]
}
