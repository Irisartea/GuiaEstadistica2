import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../config/site.config'

export function NotFoundPage() {
  useEffect(() => { document.title = `Página no encontrada · ${site.subject}` }, [])
  return <section className="wrap missing">
    <span className="eyebrow accent">Error 404</span>
    <h1 className="section-title">Página no encontrada.</h1>
    <p>Podés volver al catálogo y seguir explorando la guía.</p>
    <Link to="/#capitulos" className="text-link">Volver a capítulos</Link>
  </section>
}
