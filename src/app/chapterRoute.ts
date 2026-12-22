import type { MDXContent } from 'mdx/types'
import type { LoaderFunctionArgs } from 'react-router-dom'
import { chapters } from '../content/registry'
import type { Chapter } from '../content/types'

const contentByChapter = new Map<string, Promise<MDXContent[]>>()

function getChapterContent(chapter: Chapter) {
  const cached = contentByChapter.get(chapter.id)
  if (cached) return cached

  const content = Promise.all(chapter.topics.map(topic => topic.loadContent())).catch(error => {
    contentByChapter.delete(chapter.id)
    throw error
  })
  contentByChapter.set(chapter.id, content)
  return content
}

export async function loadChapter({ params }: LoaderFunctionArgs) {
  const index = chapters.findIndex(chapter => chapter.id === params.chapterId)
  if (index < 0) return null

  const chapter = chapters[index]
  const content = await getChapterContent(chapter)
  return { chapter, content, previous: chapters[index - 1], next: chapters[index + 1] }
}

export const loadChapterPage = () => import('../pages/ChapterPage')

export function prefetchChapter(chapter: Chapter) {
  void Promise.all([loadChapterPage(), getChapterContent(chapter)]).catch(() => {
    // The router still handles errors when the reader actually opens the chapter.
  })
}
