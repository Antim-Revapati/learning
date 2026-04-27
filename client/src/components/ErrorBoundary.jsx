import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('Error caught by boundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', height: '100vh', gap: 16, padding: 24,
          background: '#0a0a0a', color: '#e8e8e8', textAlign: 'center'
        }}>
          <div style={{ fontSize: 48 }}>⚠️</div>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>Something went wrong</h2>
          <p style={{ color: '#888', maxWidth: 400, lineHeight: 1.6 }}>
            An unexpected error occurred. Your data is safe.
          </p>
          <button
            onClick={() => { this.setState({ hasError: false }); window.location.href = '/dashboard'; }}
            style={{
              padding: '10px 24px', background: '#ffa116', color: '#000',
              border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: 14
            }}
          >
            Go to Dashboard
          </button>
          {process.env.NODE_ENV === 'development' && (
            <details style={{ marginTop: 16, color: '#ef4743', fontSize: 12, maxWidth: 600, textAlign: 'left' }}>
              <summary style={{ cursor: 'pointer' }}>Error details</summary>
              <pre style={{ marginTop: 8, whiteSpace: 'pre-wrap' }}>{this.state.error?.toString()}</pre>
            </details>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
