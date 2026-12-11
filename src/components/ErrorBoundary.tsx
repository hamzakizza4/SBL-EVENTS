import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected rendering error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary] Uncaught error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen min-h-[100dvh] pastel-atmosphere-canvas text-[#18203B] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-[28px] bg-[#F9FBFF] border border-[#5C6CA8]/20 p-7 text-center space-y-4 shadow-xl shadow-[#5C6CA8]/15">
            <div className="w-12 h-12 rounded-2xl bg-[#FCE4D8] border border-[#F7B89B]/60 flex items-center justify-center mx-auto text-[#B55432]">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-[#18203B] font-['Syne'] tracking-[-0.03em]">Something went wrong</h2>
            <p className="text-xs text-[#566085] leading-relaxed">
              The application encountered an unexpected error. Reloading will restore your session.
            </p>
            {this.state.errorMessage && (
              <p className="text-[11px] font-mono text-[#4E458E] bg-[#F4F8FE] rounded-xl p-3 break-words border border-[#5C6CA8]/18">
                {this.state.errorMessage}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 tactile-pill-btn text-xs cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Application</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
