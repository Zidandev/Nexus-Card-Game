import React, { ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCcw } from 'lucide-react';
import { GlitchText, VHSOverlay } from './VisualEffects';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8 text-center space-y-6">
          <VHSOverlay />
          <div className="w-24 h-24 bg-red-900/20 rounded-full flex items-center justify-center border border-red-900/50">
            <AlertCircle size={48} className="text-red-500" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black italic tracking-tighter uppercase text-red-500">
              <GlitchText text="SYSTEM_CRITICAL_ERROR" />
            </h2>
            <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest max-w-md mx-auto">
              The Nexus Grid has encountered a fatal instability. Attempting to recover digital signature...
            </p>
          </div>
          <pre className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl text-[10px] font-mono text-red-400 max-w-xl overflow-auto">
            {this.state.error?.message}
          </pre>
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-black uppercase tracking-widest rounded-xl transition-all flex items-center gap-2"
          >
            <RefreshCcw size={18} /> Reboot System
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
