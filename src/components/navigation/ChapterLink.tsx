import { Link } from 'react-router-dom'
import type { LinkProps } from 'react-router-dom'
import { prefetchChapter } from '../../app/chapterRoute'
import { chapterPath } from '../../content/registry'
import type { Chapter, Topic } from '../../content/types'

type ChapterLinkProps = Omit<LinkProps, 'to'> & { chapter: Chapter; topic?: Topic }

export function ChapterLink({ chapter, topic, onFocus, onPointerEnter, ...props }: ChapterLinkProps) {
  return <Link {...props} to={chapterPath(chapter, topic)}
    onFocus={event => {
      onFocus?.(event)
      prefetchChapter(chapter)
    }}
    onPointerEnter={event => {
      onPointerEnter?.(event)
      prefetchChapter(chapter)
    }} />
}
