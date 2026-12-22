import { ArrowDown, ArrowUpRight, BookOpen, Braces, Search, Sigma, SquarePen } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { prefetchChapter } from '../app/chapterRoute'
import { DistributionPlot, HeroPlot } from '../components/graphics/ProbabilityArt'
import { ChapterLink } from '../components/navigation/ChapterLink'
import { site } from '../config/site.config'
import { chapterPath, chapters, formatNumber, searchContent } from '../content/registry'
import type { Chapter, Topic } from '../content/types'
import styles from './home.module.css'

function TopicList({ chapter, topics }: { chapter: Chapter; topics: Topic[] }) {
  return <ul className={styles.topicList}>
    {topics.map(topic => <li key={topic.id}>
      <ChapterLink chapter={chapter} topic={topic}>
        <span className={styles.topicNumber}>{topic.number}</span>
        <span>{topic.title}</span>
        {topic.graphic && <span className={styles.miniPlot}><DistributionPlot kind={topic.graphic} small /></span>}
        <ArrowUpRight size={17} aria-hidden="true" />
      </ChapterLink>
      {topic.children.length > 0 && <TopicList chapter={chapter} topics={topic.children} />}
    </li>)}
  </ul>
}

const methods = [
  { title: 'Conceptos', Icon: BookOpen },
  { title: 'Fórmulas', Icon: Sigma },
  { title: 'Código en R', Icon: Braces },
  { title: 'Ejercicios', Icon: SquarePen },
]

export function HomePage() {
  const [query, setQuery] = useState('')
  const searching = query.trim().length > 0
  const results = searching ? searchContent(query) : []
  useEffect(() => {
    document.title = `${site.title} · ${site.acronym}`
    if (!chapters[0]) return
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    if (connection?.saveData || connection?.effectiveType?.endsWith('2g')) return

    const warmFirstChapter = () => prefetchChapter(chapters[0])
    if (typeof window.requestIdleCallback === 'function') {
      const idle = window.requestIdleCallback(warmFirstChapter, { timeout: 1200 })
      return () => window.cancelIdleCallback(idle)
    }
    const timer = window.setTimeout(warmFirstChapter, 450)
    return () => window.clearTimeout(timer)
  }, [])

  return <>
    <section className={styles.hero} aria-labelledby="portada-titulo">
      <div className={`wrap ${styles.heroInner}`}>
        <div className={styles.heroTop}>
          <span className="eyebrow">{site.acronym}</span>
          <span className={styles.topRule} aria-hidden="true" />
        </div>
        <div className={styles.heroContent}>
          <div className={styles.heroCopy}>
            <h1 id="portada-titulo">Guía de<br /><em>Estadística II</em></h1>
            <p>Explorá la probabilidad y las distribuciones estadísticas con teoría, procedimientos matemáticos y su aplicación en R.</p>
            <div className={styles.heroActions}>
              <Link className={styles.heroButton} to="/#capitulos">Explorar capítulos <ArrowDown size={18} aria-hidden="true" /></Link>
              <Link className={styles.projectLink} to="/#proyecto">Acerca del proyecto</Link>
            </div>
          </div>
          <figure className={styles.heroFigure} data-reveal style={{ '--reveal-delay': '120ms' } as CSSProperties}>
            <HeroPlot />
            <figcaption><span>Máquina de Galton · binomial → normal</span><span>12 ensayos · p = 0,4</span></figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section className={styles.method} aria-labelledby="guia-titulo">
      <div className={`wrap ${styles.methodInner}`}>
        <div data-reveal>
          <h2 id="guia-titulo">De la pregunta al cálculo.</h2>
          <p>Entendé cómo se construye cada modelo, seguí el cálculo paso a paso y ponelo en práctica con los ejercicios de la guía.</p>
        </div>
        <ul>{methods.map(({ title, Icon }, index) => <li key={title} data-reveal style={{ '--reveal-delay': `${index * 70}ms` } as CSSProperties}><span className={styles.methodIcon}><Icon size={18} aria-hidden="true" /></span>{title}</li>)}</ul>
      </div>
    </section>

    <section className={`wrap ${styles.catalog}`} id="capitulos" tabIndex={-1} aria-labelledby="catalog-titulo">
      <div className={styles.catalogTop} data-reveal>
        <div><div className="eyebrow accent">Contenido académico</div><h2 className="section-title" id="catalog-titulo">Explorá los capítulos.</h2></div>
        <label className={`searchbox ${styles.catalogSearch}`}>
          <Search size={19} aria-hidden="true" />
          <input type="search" aria-label="Buscar capítulos o temas" placeholder="Buscar capítulos o temas" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
      </div>
      {searching ? <div className={styles.results}>
        <p role="status">{results.length === 0 ? 'No encontramos coincidencias.' : `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}`}</p>
        <ul className={styles.topicList}>{results.map(({ chapter, topic }) => <li key={chapterPath(chapter, topic)}>
          <ChapterLink chapter={chapter} topic={topic}><span className={styles.topicNumber}>{topic?.number ?? formatNumber(chapter.number)}</span><span>{topic?.title ?? chapter.title}</span><ArrowUpRight size={17} aria-hidden="true" /></ChapterLink>
        </li>)}</ul>
      </div> : chapters.map(chapter => <article key={chapter.id} className={styles.chapter} data-reveal>
        <ChapterLink chapter={chapter} className={styles.chapterIntro} aria-label={`Leer capítulo: ${chapter.title}`}>
          <span className="eyebrow">Capítulo {formatNumber(chapter.number)}</span>
          <h3>{chapter.title}</h3>
          <p>{chapter.description}</p>
          <span className={styles.chapterAction}>Leer capítulo <ArrowUpRight size={17} aria-hidden="true" /></span>
        </ChapterLink>
        <TopicList chapter={chapter} topics={chapter.roots} />
      </article>)}
    </section>

    <section id="proyecto" tabIndex={-1} className={styles.project} aria-labelledby="proyecto-titulo">
      <div className={`wrap ${styles.projectInner}`}>
        <div data-reveal>
          <p className="eyebrow accent">{site.subject} · {site.acronym}</p>
          <h2 id="proyecto-titulo" className="section-title">Acerca del proyecto.</h2>
          <p>Una guía digital de la {site.institution} que reúne el material de {site.subject} para acompañar el estudio y la consulta durante la materia.</p>
        </div>
        <dl className={styles.credits} data-reveal style={{ '--reveal-delay': '100ms' } as CSSProperties}>{site.contributors.map(person => <div key={person.name}>
          <dt>{person.role}</dt><dd>{person.name}</dd>
        </div>)}</dl>
      </div>
    </section>
  </>
}
