import { Component, type ReactNode } from 'react'
import { getT } from '@/lib/i18n'

export class ErrorBoundary extends Component<{ children: ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null }
  static getDerivedStateFromError(err: Error) { return { err } }
  render() {
    if (this.state.err) return (
      <div className="empty"><h2>{getT().common.unexpected}</h2><p className="mut">{this.state.err.message}</p>
        <button className="btn" onClick={() => location.reload()}>↻</button></div>
    )
    return this.props.children
  }
}
