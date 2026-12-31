import { Component } from "react";
const DefaultFallback = () => (
  <div className="min-h-dvh flex items-center justify-center bg-chalk px-6 text-center">
    <div className="max-w-md">
      <h1 className="text-4xl font-display tracking-wide text-asphalt-900 mb-3">
        Something Went Wrong
      </h1>
      <p className="text-asphalt-600 mb-6">
        An unexpected error occurred. Please refresh the page or try again.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="font-display tracking-speedway uppercase bg-race-600 hover:bg-race-500 text-chalk px-6 py-3 rounded-md button-hover"
      >
        Reload Page
      </button>
    </div>
  </div>
);
/* NotFoundError/HierarchyRequestError mean something else rewrote the DOM (translation, an extension),
   not a bug, so the root redraws once instead of showing the error screen. Only once, to avoid a loop. */
const DETACHED = /^(NotFoundError|HierarchyRequestError)$/;
const isDetachedNode = (error) =>
  !!error && (DETACHED.test(error.name || "") || DETACHED.test(String(error)));

class ErrorBoundary extends Component {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error) {
    const { onDetached } = this.props;
    if (!onDetached || !isDetachedNode(error)) return;
    // Deferred: the root can't be replaced inside its own lifecycle.
    setTimeout(onDetached, 0);
  }
  render() {
    const { children, fallback = <DefaultFallback /> } = this.props;
    return this.state.hasError ? fallback : children;
  }
}
export default ErrorBoundary;
