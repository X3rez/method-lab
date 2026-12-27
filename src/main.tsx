import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from './components/ErrorBoundary'
import './design/index.css'
import { Playground } from './features/playground/Playground'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <Playground />
    </ErrorBoundary>
  </StrictMode>,
)
