import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-dark-900 flex items-center justify-center p-6">
          <div className="glass-card p-10 max-w-md w-full text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={32} className="text-red-400" />
            </div>
            <h2 className="font-display text-2xl font-black text-white mb-2">Something went wrong</h2>
            <p className="text-white/50 text-sm mb-2">
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <p className="text-white/30 text-xs mb-8">
              Try refreshing the page. If the problem persists, contact support.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="btn-brand flex items-center gap-2 mx-auto"
            >
              <RefreshCw size={15} /> Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
