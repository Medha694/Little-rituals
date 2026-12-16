import React from 'react';
import { SatinBowIllustration } from './CoquetteMotifs';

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
      message: error.message || 'An unexpected interruption occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Little Rituals boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-stationery-paper flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#F8F7F2] border border-[#BBD5F0] rounded-3xl p-8 text-center shadow-stationery">
            <div className="flex justify-center mb-4">
              <SatinBowIllustration className="w-12 h-8" tone="baby" />
            </div>
            <h1 className="font-serif-editorial text-2xl font-semibold text-[#405C78] mb-2">
              A ribbon came untied
            </h1>
            <p className="text-sm text-[#637F9D] leading-relaxed mb-6">
              Your diary paused for a moment while saving. Refresh the page to continue seamlessly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#405C78] text-[#F8F7F2] text-sm font-medium hover:bg-[#2F465E] transition-colors cursor-pointer"
            >
              Reload Diary
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
