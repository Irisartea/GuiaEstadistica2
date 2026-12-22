import { Check, ChevronDown, Clipboard, CircleAlert } from 'lucide-react'
import Prism from 'prismjs'
import 'prismjs/components/prism-r'
import { isValidElement, useEffect, useRef, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import type { MDXComponents } from 'mdx/types'
import styles from './academic.module.css'

export function RCodeBlock({ code, title = '' }: { code: string; title?: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    window.clearTimeout(timer.current)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code)
      } else {
        const field = document.createElement('textarea')
        const focused = document.activeElement as HTMLElement | null
        field.value = code
        field.style.position = 'fixed'
        field.style.opacity = '0'
        document.body.appendChild(field)
        try {
          field.select()
          if (!document.execCommand('copy')) throw new Error('Portapapeles no disponible')
        } finally {
          field.remove()
          focused?.focus({ preventScroll: true })
        }
      }
      setStatus('copied')
    } catch {
      setStatus('error')
    }
    timer.current = window.setTimeout(() => setStatus('idle'), 2400)
  }

  return <div className={styles.codeBlock}>
    <div className={styles.codeHeader}>
      <div><span className={styles.language}>R</span>{title && <span>{title}</span>}</div>
      <button type="button" onClick={copy}>
        {status === 'copied' ? <Check size={16} aria-hidden="true" /> : status === 'error' ? <CircleAlert size={16} aria-hidden="true" /> : <Clipboard size={16} aria-hidden="true" />}
        <span aria-live="polite">{status === 'copied' ? 'Copiado' : status === 'error' ? 'No se pudo copiar' : 'Copiar código'}</span>
      </button>
    </div>
    <pre tabIndex={0} aria-label={title || 'Código en R'}><code dangerouslySetInnerHTML={{ __html: Prism.highlight(code, Prism.languages.r, 'r') }} /></pre>
  </div>
}

function Code({ children, ...props }: ComponentProps<'pre'>) {
  if (isValidElement<{ className?: string; children?: string }>(children) && children.props.className === 'language-r') {
    const { children: code } = children.props
    return <RCodeBlock code={(code ?? '').replace(/\n$/, '')} />
  }
  return <pre {...props}>{children}</pre>
}

export function WorkedExample({ title, children }: { title: string; children: ReactNode }) {
  return <section className={styles.worked}>
    <header><span className="eyebrow accent">Ejemplo resuelto</span><h4>{title}</h4></header>
    {children}
  </section>
}

export function Result({ children }: { children: ReactNode }) {
  return <div className={styles.result}><span className="eyebrow">Resultado esperado</span>{children}</div>
}

export function Exercise({ number, children }: { number: number; children: ReactNode }) {
  return <section className={styles.exercise}><h5>Ejercicio {number}</h5>{children}</section>
}

export function ExerciseSolution({ children }: { children: ReactNode }) {
  const [hasOpened, setHasOpened] = useState(false)

  return <details className={styles.solution} onToggle={event => {
    if (event.currentTarget.open) setHasOpened(true)
  }}>
    <summary>
      <span className={styles.solutionControl}>
        <span className={styles.solutionShow}>Ver solución</span>
        <span className={styles.solutionHide}>Ocultar solución</span>
        <ChevronDown size={18} aria-hidden="true" />
      </span>
    </summary>
    {hasOpened && <div className={styles.solutionContent}>{children}</div>}
  </details>
}

export const academicComponents: MDXComponents = { pre: Code, RCodeBlock, WorkedExample, Result, Exercise, ExerciseSolution }
