import { ArrowUpRight, BookOpen, ChevronDown, House, Info, LibraryBig, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { Link, useLocation, useNavigation } from 'react-router-dom'
import { site } from '../../config/site.config'
import { chapterPath, chapters, formatNumber, searchContent } from '../../content/registry'
import type { Chapter, Topic } from '../../content/types'
import { ChapterLink } from './ChapterLink'
import styles from './navigation.module.css'

function useTheme() {
  const root = document.documentElement
  const [dark, setDark] = useState(() =>
    (root.dataset.theme ?? root.dataset.systemTheme) === 'dark',
  )

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const syncSystemTheme = ({ matches }: MediaQueryListEvent | MediaQueryList) => {
      root.dataset.systemTheme = matches ? 'dark' : 'light'
      if (!root.dataset.theme) setDark(matches)
    }
    syncSystemTheme(media)
    media.addEventListener('change', syncSystemTheme)
    return () => media.removeEventListener('change', syncSystemTheme)
  }, [root])

  function toggle(event?: MouseEvent<HTMLElement>) {
    const theme = dark ? 'light' : 'dark'
    const apply = () => {
      root.dataset.theme = theme
      flushSync(() => setDark(!dark))
    }
    try { localStorage.setItem('estadistica-ii-tema', theme) } catch { /* The current page still updates. */ }

    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const transition = (document as Document & { startViewTransition?: (update: () => void) => unknown }).startViewTransition
    if (!calm && transition && event) {
      const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
      const x = left + width / 2
      const y = top + height / 2
      root.style.setProperty('--theme-x', `${x}px`)
      root.style.setProperty('--theme-y', `${y}px`)
      root.style.setProperty('--theme-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`)
      transition.call(document, apply)
      return
    }
    if (!calm) {
      root.classList.add('theme-fade')
      window.setTimeout(() => root.classList.remove('theme-fade'), 500)
    }
    apply()
  }

  return { dark, toggle }
}

function MenuTopics({ chapter, topics, close }: { chapter: Chapter; topics: Topic[]; close: () => void }) {
  const { pathname, hash } = useLocation()
  return <ul className={styles.topics}>
    {topics.map(topic => <li key={topic.id}>
      <ChapterLink chapter={chapter} topic={topic} onClick={close}
        aria-current={pathname + hash === chapterPath(chapter, topic) ? 'location' : undefined}>
        <span>{topic.number}</span>{topic.title}
      </ChapterLink>
      {topic.children.length > 0 && <MenuTopics chapter={chapter} topics={topic.children} close={close} />}
    </li>)}
  </ul>
}

function DrawerChapter({ chapter, close }: { chapter: Chapter; close: () => void }) {
  const { pathname, hash } = useLocation()
  const active = pathname === chapterPath(chapter)
  const [disclosure, setDisclosure] = useState<boolean>()
  const expanded = disclosure ?? (active || chapters.length === 1)
  const topicId = `menu-temas-${chapter.id}`

  return <li>
    <div className={styles.chapterRow} data-active={active || undefined}>
      <ChapterLink chapter={chapter} onClick={close} aria-current={active && !hash ? 'page' : undefined}>
        <span className={styles.chapterNumber}>{formatNumber(chapter.number)}</span>
        <span>{chapter.title}</span>
        <ArrowUpRight size={15} aria-hidden="true" />
      </ChapterLink>
      <button type="button" aria-label={`Temas de ${chapter.title}`} aria-expanded={expanded} aria-controls={topicId}
        onClick={() => setDisclosure(!expanded)}>
        <ChevronDown size={17} aria-hidden="true" />
      </button>
    </div>
    <div id={topicId} hidden={!expanded}>
      <MenuTopics chapter={chapter} topics={chapter.roots} close={close} />
    </div>
  </li>
}

export function Header() {
  const { pathname, hash } = useLocation()
  const loadingChapter = useNavigation().location?.pathname.startsWith('/capitulos/')
  const { dark, toggle } = useTheme()
  const themeAction = dark ? 'Activar modo claro' : 'Activar modo oscuro'
  const dialog = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const results = query.trim() ? searchContent(query) : null
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  function close() {
    const drawer = dialog.current
    if (!drawer?.open || 'closing' in drawer.dataset) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return drawer.close()
    drawer.dataset.closing = ''
    window.setTimeout(() => { delete drawer.dataset.closing; drawer.close() }, 220)
  }

  function show() {
    if (dialog.current?.open) return
    setQuery('')
    dialog.current?.showModal()
    setOpen(true)
  }

  return <>
    <header className={styles.header} data-scrolled={scrolled || undefined}>
      <div className={`wrap ${styles.bar}`}>
        <Link to="/" className={styles.brand} aria-label={`${site.subject}, inicio`}>
          <span className={styles.mark} aria-hidden="true"><span /><span /><span /><span /></span>
          <span><strong>{site.subject}</strong><small>GUÍA ACADÉMICA · {site.acronym}</small></span>
        </Link>
        <nav aria-label="Navegación principal" className={styles.links}>
          <Link to="/#capitulos" aria-current={hash === '#capitulos' || pathname.startsWith('/capitulos/') ? 'location' : undefined}>Capítulos</Link>
          <Link to="/#proyecto" aria-current={hash === '#proyecto' ? 'location' : undefined}>Acerca del proyecto</Link>
        </nav>
        <div className={styles.actions}>
          <button type="button" className={`${styles.theme} ${styles.themeSwitch}`} aria-label={themeAction} title={themeAction} onClick={toggle}>
            <span className={styles.themeIcon}>
              {dark ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
            </span>
            <span className={styles.themeName}>{dark ? 'Oscuro' : 'Claro'}</span>
          </button>
          <button type="button" className={styles.menuButton} aria-label="Menú" aria-haspopup="dialog" aria-controls="menu-guia" aria-expanded={open} onClick={show}>
            <Menu size={19} aria-hidden="true" /><span>Menú</span>
          </button>
        </div>
      </div>
      <span className={styles.loadingStatus} role="status">{loadingChapter ? 'Abriendo capítulo…' : ''}</span>
      {loadingChapter && <span className={styles.loadingRail} aria-hidden="true" />}
    </header>
    <dialog ref={dialog} className={styles.drawer} id="menu-guia" aria-labelledby="menu-titulo"
      onClose={() => { if (!dialog.current?.open) setOpen(false) }}
      onClick={event => { if (event.target === dialog.current && !panel.current?.contains(event.target as Node)) close() }}>
      <div className={styles.panel} ref={panel}>
        <div className={styles.drawerHeading}>
          <h2 id="menu-titulo">Navegación</h2>
          <button type="button" className={styles.theme} aria-label="Cerrar menú" onClick={close} autoFocus><X size={22} aria-hidden="true" /></button>
        </div>
        <label className={`searchbox ${styles.search}`}>
          <Search size={18} aria-hidden="true" />
          <input type="search" aria-label="Buscar en el menú" placeholder="Buscar en la guía" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <nav aria-label="Menú lateral">
          {results ? <ul className={styles.topics}>
            {results.map(({ chapter, topic }) => <li key={chapterPath(chapter, topic)}>
              <ChapterLink chapter={chapter} topic={topic} onClick={close}><span>{topic?.number ?? formatNumber(chapter.number)}</span>{topic?.title ?? chapter.title}</ChapterLink>
            </li>)}
            {results.length === 0 && <li role="status" className={styles.empty}>No encontramos coincidencias.</li>}
          </ul> : <>
            <div className={styles.drawerLinks}>
              <Link to="/" onClick={close} aria-current={pathname === '/' && !hash ? 'page' : undefined}><House size={17} aria-hidden="true" /> Inicio</Link>
              <Link to="/#capitulos" onClick={close} aria-current={hash === '#capitulos' ? 'location' : undefined}><LibraryBig size={17} aria-hidden="true" /> Capítulos</Link>
              <Link to="/#proyecto" onClick={close} aria-current={hash === '#proyecto' ? 'location' : undefined}><Info size={17} aria-hidden="true" /> Acerca del proyecto</Link>
            </div>
            {chapters.length > 0 && <>
              <h3 className={styles.drawerCatalog}><BookOpen size={16} aria-hidden="true" /> Capítulos de la guía</h3>
              <ul className={styles.drawerChapters}>
                {chapters.map(chapter => <DrawerChapter key={chapter.id} chapter={chapter} close={close} />)}
              </ul>
            </>}
          </>}
        </nav>
      </div>
    </dialog>
  </>
}
