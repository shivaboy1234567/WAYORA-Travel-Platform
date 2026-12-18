import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="glass-panel max-w-md w-full rounded-2xl p-6 text-center space-y-4">
            <AlertTriangle className="w-8 h-8 text-[#B45309] mx-auto" />
            <h1 className="font-display text-2xl font-semibold text-[#0B1F3A]">
              Something interrupted your session
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              We encountered a temporary issue loading your travel workspace. Reload
              the page to continue safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold transition-colors"
            >
              Reload WAYORA
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
