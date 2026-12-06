import React from 'react';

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

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const raw = error instanceof Error ? error.message : 'Something went wrong.';
    let friendly = 'An unexpected error occurred while saving or loading data.';
    try {
      const parsed = JSON.parse(raw) as { error?: string; operationType?: string };
      if (parsed.error && parsed.error.toLowerCase().includes('permission')) {
        friendly =
          'Permission denied. Sign in with an authorized DAM editorial account to update news or events.';
      } else if (parsed.error) {
        friendly = parsed.error;
      }
    } catch {
      friendly = raw;
    }
    return { hasError: true, message: friendly };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen flex items-center justify-center p-lg bg-light-surface-alt dark:bg-dark-surface-alt text-light-on-surface dark:text-dark-on-surface"
        >
          <div className="max-w-lg w-full p-xl rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex flex-col gap-md hc-surface">
            <h1 className="font-headline text-headline-md text-light-primary dark:text-dark-primary">
              Something went wrong
            </h1>
            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="self-start inline-flex items-center justify-center min-h-12 px-lg py-sm rounded bg-blue-900 text-paper font-label text-label-lg hover:bg-blue-600"
            >
              <span>Return to app</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
