import { Component, type ReactNode } from 'react'
import { clearSaved } from '@/lib/storage'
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
        <h1 className="text-xl font-semibold tracking-tight">MethodLab stopped working</h1>
        <p>Reload the page to continue where you were. If it happens again, start fresh: that clears your saved value and settings, but keeps your favorites and solved challenges.</p>
        <div className="flex gap-2 pt-1">
          <Button variant="primary" onClick={() => location.reload()}>Reload</Button>
          <Button variant="outline" onClick={() => { clearSaved(); location.replace(location.pathname) }}>Start fresh</Button>
        </div>
      </main>
    )
  }
}
