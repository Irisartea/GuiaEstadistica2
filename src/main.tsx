import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './app/router'
import './styles/typography.css'
import './styles/tokens.css'
import './styles/global.css'

window.history.scrollRestoration = 'manual'
createRoot(document.getElementById('root')!).render(<RouterProvider router={router} />)
