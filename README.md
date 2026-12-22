# Guía de Estadística II · UPSA

Guía académica de la Universidad Privada de Santa Cruz de la Sierra. El capítulo disponible reúne los fundamentos de las variables aleatorias y cuatro distribuciones discretas, con ejemplos resueltos, código en R y ejercicios propuestos.

## Ejecutar en local

Usá Node.js 22.12 o posterior. Desde la raíz del proyecto:

```bash
npm install
npm run dev
```

Abrí la dirección que imprime Vite, normalmente `http://localhost:5173`. En PowerShell, si la política de ejecución bloquea `npm.ps1`, usá `npm.cmd`.

```bash
npm run check
npm run build
npm run preview
```

`check` comprueba los tipos. `build` genera `dist/` y `preview` sirve esa compilación para revisarla en el navegador.

## Editar la guía

- Los nombres, roles e identificación académica se editan en `src/config/site.config.ts`.
- La paleta de ambos temas y las familias tipográficas están en `src/styles/tokens.css`. Los colores de la portada y del código están en sus módulos CSS.
- Las fuentes locales se cargan en `src/styles/typography.css`.
- Los capítulos están en `src/content/chapters/`. Cada carpeta de capítulo lleva un `chapter.ts` y una carpeta por tema. Los subtemas se guardan al mismo nivel que los temas y declaran su `parentId`.
- El registro descubre esos archivos con `import.meta.glob`. A partir de ellos se generan el catálogo, el menú, la búsqueda, el índice, las anclas y los enlaces entre capítulos.

### Agregar un capítulo

Creá una carpeta dentro de `src/content/chapters/` y agregá un `chapter.ts`. Elegí un identificador URL único y el número real del capítulo. Agregá al menos un tema con su `meta.ts` y `content.mdx`. El campo `graphic` es opcional.

```ts
import type { ChapterMeta } from '../../types'

export default {
  id: 'identificador-del-capitulo',
  number: 2,
  title: 'Título del capítulo',
  description: 'Descripción para el catálogo y la portada.',
} satisfies ChapterMeta
```

### Agregar un tema

Este ejemplo muestra una carpeta completa. Los valores corresponden a un tema de demostración para un capítulo nuevo.

```text
src/content/chapters/02-identificador/
├── chapter.ts
└── 01-lectura/
    ├── meta.ts
    └── content.mdx
```

`meta.ts`

```ts
import type { TopicMeta } from '../../../types'

export default {
  id: 'lectura',
  chapterId: 'identificador-del-capitulo',
  number: '2.1',
  title: 'Lectura',
  slug: 'lectura',
  order: [2, 1],
  description: 'Descripción breve del tema.',
  keywords: ['probabilidad', 'R'],
} satisfies TopicMeta
```

`content.mdx`

````mdx
Si $X$ cuenta los éxitos, la probabilidad de cada resultado cumple:

$$
0 \le P(X=x) \le 1
$$

<WorkedExample title="Probabilidad puntual">

Calculá en R la probabilidad de un éxito en dos ensayos con $p=0.5$.

```r
dbinom(1, size = 2, prob = 0.5)
```

<Result>

$P(X=1)=0.5$

</Result>

</WorkedExample>

#### Ejercicios propuestos

<Exercise number={1}>

1. ¿Cuál es la probabilidad de obtener dos éxitos?

</Exercise>
````

Usá `$...$` para fórmulas dentro de un párrafo y `$$` en líneas propias para ecuaciones destacadas. Los bloques cercados con `r` se resaltan e incluyen el botón de copiado. Para un título dentro del bloque, podés usar `<RCodeBlock title="Función directa en R" code={'dbinom(1, size = 2, prob = 0.5)'} />`.

El registro ordena los temas por `order` numérico. Para un subtema `2.1.1`, usá `order: [2, 1, 1]` y `parentId: 'lectura'`. Sus URLs se forman con el identificador del capítulo y el `slug` del tema, por ejemplo `/capitulos/identificador-del-capitulo#lectura`. Conservá esos valores al editar títulos para mantener los enlaces compartidos.

## Desplegar en Vercel

Importá el proyecto en Vercel cuando corresponda y seleccioná la raíz de esta aplicación. `vercel.json` configura Vite, la salida `dist/` y la reescritura necesaria para que las rutas directas funcionen al recargar. El proyecto se compila con `npm run build`. El PDF, el ZIP y las capturas de referencia quedan fuera de la aplicación y de la carga mediante Vercel CLI.

[Documentación de Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite)
