import { Component, type ReactNode } from 'react'
import { clearSaved } from '@/lib/storage'
import { t } from '@/i18n'
import { Button } from './ui/button'

/** Last resort: explains the problem and offers a way out instead of a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main role="alert" className="mx-auto max-w-md space-y-3 p-6 pt-[20vh]">
        <h1 className="text-xl font-semibold tracking-tight">{t('MethodLab stopped working')}</h1>
        <p>{t('Reload the page to continue where you were. If it happens again, start fresh: that clears your saved value and layout, but keeps your favorites and solved challenges.')}</p>
        <div className="flex gap-2 pt-1">
          <Button variant="primary" onClick={() => location.reload()}>{t('Reload')}</Button>
          <Button variant="outline" onClick={() => { clearSaved(); location.replace(location.pathname) }}>{t('Start fresh')}</Button>
        </div>
      </main>
    )
  }
}
