import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react'
import { memo, useEffect } from 'react'
import type { MDXContent } from 'mdx/types'
import { Link, useLoaderData } from 'react-router-dom'
import type { loadChapter } from '../app/chapterRoute'
import { academicComponents } from '../components/academic/Academic'
import { DistributionFigure, DistributionPlot } from '../components/graphics/ProbabilityArt'
import { ChapterLink } from '../components/navigation/ChapterLink'
import { site } from '../config/site.config'
import { chapterPath, formatNumber } from '../content/registry'
import type { Chapter, Topic } from '../content/types'
import { ChapterIndex } from './ChapterIndex'
import { NotFoundPage } from './NotFoundPage'
import 'katex/dist/katex.min.css'
import styles from './chapter.module.css'

type SectionProps = { chapter: Chapter; topic: Topic; Content: MDXContent; previous?: Topic; next?: Topic }

function TopicNavigation({ chapter, topic, previous, next }: Omit<SectionProps, 'Content'>) {
  return <nav className={styles.topicNavigation} aria-label={`Navegación del tema ${topic.number}`}>
    {previous && <Link to={chapterPath(chapter, previous)}>
      <span className="eyebrow"><ArrowLeft size={15} aria-hidden="true" /> Tema anterior</span>
      <span>{previous.title}</span>
    </Link>}
    {next && <Link to={chapterPath(chapter, next)} className={styles.nextTopic}>
      <span className="eyebrow">Siguiente tema <ArrowRight size={15} aria-hidden="true" /></span>
      <span>{next.title}</span>
    </Link>}
  </nav>
}

const Section = memo(function Section({ chapter, topic, Content, previous, next }: SectionProps) {
  const Heading = topic.order.length === 2 ? 'h2' : 'h3'
  return <section id={topic.slug} tabIndex={-1} aria-labelledby={`titulo-${topic.slug}`} className={styles.topic}>
    <Heading id={`titulo-${topic.slug}`} className={styles.topicTitle}>
      <span>{topic.number}</span> {topic.title}
    </Heading>
    {topic.graphic && <DistributionFigure kind={topic.graphic} />}
    <Content components={academicComponents} />
    {(previous || next) && <TopicNavigation chapter={chapter} topic={topic} previous={previous} next={next} />}
  </section>
})

export function ChapterPage() {
  const data = useLoaderData<typeof loadChapter>()
  const chapter = data?.chapter

  useEffect(() => {
    if (chapter) document.title = `${chapter.title} · ${site.subject} · ${site.acronym}`
  }, [chapter])

  if (!data) return <NotFoundPage />
  const { chapter: current, content, previous, next } = data

  return <>
    <nav className={`wrap ${styles.breadcrumb}`} aria-label="Ruta del capítulo">
      <Link to="/">Inicio</Link>
      <ChevronRight size={14} aria-hidden="true" />
      <Link to="/#capitulos">Capítulos</Link>
      <ChevronRight size={14} aria-hidden="true" />
      <span aria-current="page">Capítulo {formatNumber(current.number)}</span>
    </nav>
    <header className={styles.hero}>
      <div className={`wrap ${styles.heroInner}`}>
        <div>
          <span className="eyebrow">Capítulo {formatNumber(current.number)}</span>
          <h1>{current.title}</h1>
          <p>{current.description}</p>
          <Link to={chapterPath(current, current.topics[0])} className={styles.startReading}>Empezar a leer <ArrowDown size={16} aria-hidden="true" /></Link>
        </div>
        {current.graphic && <div className={styles.heroGraph}><DistributionPlot kind={current.graphic} small /></div>}
      </div>
    </header>
    <div className={`wrap ${styles.reader}`}>
      <ChapterIndex chapter={current} key={current.id} />
      <article className={styles.article} aria-label={current.title}>
        {current.topics.map((topic, index) => <Section key={topic.id} chapter={current} topic={topic}
          Content={content[index]} previous={current.topics[index - 1]} next={current.topics[index + 1]} />)}
        {(previous || next) && <nav className={styles.neighbors} aria-label="Navegación entre capítulos">
          {previous && <ChapterLink chapter={previous}><span className="eyebrow">Anterior</span>{previous.title}</ChapterLink>}
          {next && <ChapterLink chapter={next}><span className="eyebrow">Siguiente</span>{next.title}</ChapterLink>}
        </nav>}
        <Link to="/#capitulos" className="text-link">Volver a capítulos <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </article>
    </div>
  </>
}
