import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Header } from '../components/navigation/Header'
import { site } from '../config/site.config'

/** Muestra con una transición suave los elementos marcados con data-reveal cuando entran en pantalla. */
function useReveal(pathname: string) {
  useEffect(() => {
    const root = document.documentElement
    const elements = [...document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-shown])')]
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elements.forEach(element => element.setAttribute('data-shown', ''))
      return
    }
    root.classList.add('reveal-ready')
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.setAttribute('data-shown', '')
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: .08 })
    elements.forEach(element => observer.observe(element))
    const main = document.getElementById('contenido')
    const additions = new MutationObserver(() => {
      main?.querySelectorAll<HTMLElement>('[data-reveal]:not([data-shown])').forEach(element => observer.observe(element))
    })
    if (main) additions.observe(main, { childList: true, subtree: true })
    return () => { observer.disconnect(); additions.disconnect() }
  }, [pathname])
}

export function App() {
  const { pathname, hash, key } = useLocation()
  const previousPath = useRef(pathname)
  useReveal(pathname)

  useLayoutEffect(() => {
    const samePage = previousPath.current === pathname
    previousPath.current = pathname
    const behavior: ScrollBehavior = samePage && key !== 'default' ? 'smooth' : 'instant'
    const anchor = hash && document.getElementById(hash.slice(1))
    if (anchor) {
      anchor.scrollIntoView({ behavior })
      anchor.focus({ preventScroll: true })
      if (behavior === 'smooth') return
      const correction = new AbortController()
      const cancel = () => correction.abort()
      const options = { once: true, passive: true, signal: correction.signal }
      for (const event of ['wheel', 'pointerdown', 'touchstart', 'keydown']) {
        window.addEventListener(event, cancel, options)
      }
      void document.fonts.ready.then(() => requestAnimationFrame(() => {
        if (!correction.signal.aborted) anchor.scrollIntoView({ behavior: 'instant' })
        cancel()
      }))
      return cancel
    } else {
      window.scrollTo({ top: 0, behavior })
      if (key !== 'default') document.getElementById('contenido')?.focus({ preventScroll: true })
    }
  }, [pathname, hash, key])

  return <>
    <a href="#contenido" className="skip-link">Saltar al contenido</a>
    <Header />
    <main id="contenido" tabIndex={-1}><div className="page" key={pathname}><Outlet /></div></main>
    <footer className="footer">
      <div className="wrap footer-inner">
        <Link to="/" className="footer-title">{site.title}</Link>
        <span>{site.institution}</span>
        <span className="eyebrow">{site.acronym}</span>
      </div>
    </footer>
  </>
}
