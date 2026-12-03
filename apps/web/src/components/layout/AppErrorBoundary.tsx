import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

type BoundaryState = { error: Error | null };

export default class AppErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState { return { error }; }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('AgriCycle recovered from a rendering error.', error, info.componentStack);
  }

  render() {
    if (this.state.error) return <main className="page not-found" role="alert"><p className="eyebrow">AGRICYCLE / RECOVERY</p><h1>That view could not load.</h1><p>Reload the page to recover a missing or outdated app file, or return home to try another route.</p><div className="button-row"><button className="button" type="button" onClick={() => window.location.reload()}>Reload page</button><Link className="button secondary" to="/" onClick={() => this.setState({ error: null })}>Return to AgriCycle</Link></div><details className="filtered-options"><summary>Technical details</summary><p>{this.state.error.message || 'The page encountered a rendering error.'}</p></details></main>;
    return this.props.children;
  }
}

export function RouteErrorBoundary({ children }: { children: ReactNode }) {
  const location = useLocation();
  return <AppErrorBoundary key={location.key}>{children}</AppErrorBoundary>;
}
