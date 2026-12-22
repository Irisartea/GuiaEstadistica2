import { createBrowserRouter } from 'react-router-dom'
import { App } from './App'
import { loadChapter, loadChapterPage } from './chapterRoute'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'

export const router = createBrowserRouter([{
  element: <App />,
  HydrateFallback: () => <main className="wrap missing"><p role="status">Cargando contenido…</p></main>,
  children: [
    { index: true, element: <HomePage /> },
    {
      path: 'capitulos/:chapterId',
      loader: loadChapter,
      lazy: async () => {
        const { ChapterPage } = await loadChapterPage()
        return { Component: ChapterPage }
      },
    },
    { path: '*', element: <NotFoundPage /> },
  ],
}])
