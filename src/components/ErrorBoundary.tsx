/** Catches a page that crashed or could not be downloaded and offers a reload. */
import { Component, type ReactNode } from "react";

export class ErrorBoundary extends Component<{ children: ReactNode }, { hasFailed: boolean }> {
  override state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  override render() {
    if (!this.state.hasFailed) return this.props.children;
    return (
      <div role="alert" className="max-w-md p-6">
        <h1 className="font-display text-title text-alarm">This page did not load</h1>
        <p className="mt-2">Check your connection, then reload.</p>
        <button type="button" className="control mt-4" onClick={() => location.reload()}>
          Reload
        </button>
      </div>
    );
  }
}
