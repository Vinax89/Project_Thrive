import { Component, ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { err?: any }> {
  state = { err: undefined as any };
  static getDerivedStateFromError(err: any) { return { err }; }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div style={{ padding: 16 }}>
        <h2>Client error</h2>
        <pre style={{ color: '#b00020', whiteSpace: 'pre-wrap' }}>
          {String(this.state.err?.message || this.state.err)}
        </pre>
      </div>
    );
  }
}
