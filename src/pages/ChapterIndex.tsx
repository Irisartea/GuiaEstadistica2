import { BookOpen, ChevronDown, List } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { chapterPath } from '../content/registry'
import type { Chapter, Topic } from '../content/types'
import styles from './chapter.module.css'

type IndexTopicsProps = {
  chapter: Chapter
  topics: Topic[]
  activeSlug: string
  onSelect: () => void
}

function IndexTopics({ chapter, topics, activeSlug, onSelect }: IndexTopicsProps) {
  return <ul>
    {topics.map(topic => <li key={topic.id}>
      <Link to={chapterPath(chapter, topic)} onClick={onSelect} aria-current={activeSlug === topic.slug ? 'location' : undefined}>
        <span>{topic.number}</span><span>{topic.title}</span>
      </Link>
      {topic.children.length > 0 && <IndexTopics chapter={chapter} topics={topic.children} activeSlug={activeSlug} onSelect={onSelect} />}
    </li>)}
  </ul>
}

function useReadingTopic(chapter: Chapter) {
  const { hash } = useLocation()
  const [slug, setSlug] = useState(() => hash.slice(1) || chapter.topics[0].slug)

  useEffect(() => {
    const sections = chapter.topics
      .map(topic => document.getElementById(topic.slug))
      .filter((section): section is HTMLElement => section !== null)
    if (!sections.length) return

    let frame = 0
    let readingLine = 0

    function updateTopic() {
      frame = 0
      let current = sections[0]
      for (const section of sections) {
        if (section.getBoundingClientRect().top > readingLine) break
        current = section
      }
      setSlug(current.id)
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(updateTopic)
    }

    function measure() {
      readingLine = Number.parseFloat(getComputedStyle(sections[0]).scrollMarginBlockStart) + 8
      schedule()
    }

    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
    }
  }, [chapter])

  return chapter.topics.find(topic => topic.slug === slug) ?? chapter.topics[0]
}

export function ChapterIndex({ chapter }: { chapter: Chapter }) {
  const active = useReadingTopic(chapter)
  const [open, setOpen] = useState(false)
  const index = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const close = () => setOpen(false)

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !index.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  return <aside className={styles.index} ref={index} data-open={open || undefined}
    onKeyDown={event => {
      if (event.key === 'Escape' && open && toggle.current?.getClientRects().length) {
        close()
        toggle.current.focus()
      }
    }}>
    <button type="button" className={styles.indexToggle} ref={toggle} aria-expanded={open} aria-controls="indice-capitulo"
      onClick={() => setOpen(value => !value)}>
      <List size={19} aria-hidden="true" />
      <span>Índice del capítulo</span>
      <span className={styles.currentNumber} aria-hidden="true">{active.number}</span>
      <ChevronDown size={18} aria-hidden="true" />
    </button>
    <nav id="indice-capitulo" className={styles.indexPanel} aria-label="Índice del capítulo">
      <h2><BookOpen size={20} aria-hidden="true" /> En este capítulo</h2>
      <IndexTopics chapter={chapter} topics={chapter.roots} activeSlug={active.slug} onSelect={close} />
    </nav>
  </aside>
}
