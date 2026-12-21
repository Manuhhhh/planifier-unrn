import { Component } from "react";
import type { ReactNode } from "react";
import { Button } from "./ui.tsx";

/** Keeps the rest of the app on screen when a part that loads on demand fails to arrive. */
export class LoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex flex-col items-start gap-3 p-6">
        <p>No se pudo cargar esta vista. Revisá la conexión y recargá la página.</p>
        <Button onClick={() => location.reload()}>Recargar</Button>
      </div>
    );
  }
}
