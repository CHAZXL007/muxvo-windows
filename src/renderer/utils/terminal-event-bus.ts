/**
 * Terminal Event Bus — Centralized event management for all terminals
 *
 * Solves the N×listeners problem: instead of each terminal registering its own
 * global event listeners, we register ONE listener per event type and dispatch
 * to specific terminals via a map.
 *
 * Performance impact:
 * - Before: N terminals × 8 event types = 8N listeners
 * - After: 8 total listeners (regardless of N)
 */

interface TerminalEventHandler {
  (event?: any): void;
}

interface TerminalEventHandlers {
  themeChange: Map<string, TerminalEventHandler>;
  globalZoom: Map<string, TerminalEventHandler>;
  terminalRefit: Map<string, TerminalEventHandler>;
  terminalFocus: Map<string, TerminalEventHandler>;
  terminalScroll: Map<string, TerminalEventHandler>;
  windowBlur: Map<string, TerminalEventHandler>;
  windowFocus: Map<string, TerminalEventHandler>;
  visibilityChange: Map<string, TerminalEventHandler>;
}

class TerminalEventBus {
  private handlers: TerminalEventHandlers = {
    themeChange: new Map(),
    globalZoom: new Map(),
    terminalRefit: new Map(),
    terminalFocus: new Map(),
    terminalScroll: new Map(),
    windowBlur: new Map(),
    windowFocus: new Map(),
    visibilityChange: new Map(),
  };

  private initialized = false;

  /** Initialize the global event listeners (call once at app startup) */
  init(): void {
    if (this.initialized) return;

    // Theme change
    window.addEventListener('muxvo:theme-change', (e) => {
      const event = e as CustomEvent<{ theme: string }>;
      this.handlers.themeChange.forEach((handler) => handler(event));
    });

    // Global zoom
    window.addEventListener('muxvo:global-zoom', (e) => {
      this.handlers.globalZoom.forEach((handler) => handler(e));
    });

    // Terminal refit
    window.addEventListener('muxvo:terminal-refit', () => {
      this.handlers.terminalRefit.forEach((handler) => handler());
    });

    // Terminal focus
    window.addEventListener('muxvo:terminal-focus', (e) => {
      const event = e as CustomEvent<string>;
      const targetId = event.detail;
      const handler = this.handlers.terminalFocus.get(targetId);
      if (handler) handler(event);
    });

    // Terminal scroll
    window.addEventListener('muxvo:terminal-scroll', (e) => {
      const event = e as CustomEvent<{ id: string; deltaY: number }>;
      const targetId = event.detail.id;
      const handler = this.handlers.terminalScroll.get(targetId);
      if (handler) handler(event);
    });

    // Window blur
    window.addEventListener('blur', () => {
      this.handlers.windowBlur.forEach((handler) => handler());
    });

    // Window focus
    window.addEventListener('focus', () => {
      this.handlers.windowFocus.forEach((handler) => handler());
    });

    // Visibility change
    document.addEventListener('visibilitychange', () => {
      this.handlers.visibilityChange.forEach((handler) => handler());
    });

    this.initialized = true;
  }

  /** Register a handler for a specific terminal */
  subscribe(terminalId: string, handlers: {
    onThemeChange?: TerminalEventHandler;
    onGlobalZoom?: TerminalEventHandler;
    onRefit?: TerminalEventHandler;
    onFocus?: TerminalEventHandler;
    onScroll?: TerminalEventHandler;
    onWindowBlur?: TerminalEventHandler;
    onWindowFocus?: TerminalEventHandler;
    onVisibilityChange?: TerminalEventHandler;
  }): () => void {
    // Add handlers to maps
    if (handlers.onThemeChange) this.handlers.themeChange.set(terminalId, handlers.onThemeChange);
    if (handlers.onGlobalZoom) this.handlers.globalZoom.set(terminalId, handlers.onGlobalZoom);
    if (handlers.onRefit) this.handlers.terminalRefit.set(terminalId, handlers.onRefit);
    if (handlers.onFocus) this.handlers.terminalFocus.set(terminalId, handlers.onFocus);
    if (handlers.onScroll) this.handlers.terminalScroll.set(terminalId, handlers.onScroll);
    if (handlers.onWindowBlur) this.handlers.windowBlur.set(terminalId, handlers.onWindowBlur);
    if (handlers.onWindowFocus) this.handlers.windowFocus.set(terminalId, handlers.onWindowFocus);
    if (handlers.onVisibilityChange) this.handlers.visibilityChange.set(terminalId, handlers.onVisibilityChange);

    // Return unsubscribe function
    return () => {
      this.handlers.themeChange.delete(terminalId);
      this.handlers.globalZoom.delete(terminalId);
      this.handlers.terminalRefit.delete(terminalId);
      this.handlers.terminalFocus.delete(terminalId);
      this.handlers.terminalScroll.delete(terminalId);
      this.handlers.windowBlur.delete(terminalId);
      this.handlers.windowFocus.delete(terminalId);
      this.handlers.visibilityChange.delete(terminalId);
    };
  }

  /** Clean up all listeners (call on app unmount) */
  dispose(): void {
    this.handlers.themeChange.clear();
    this.handlers.globalZoom.clear();
    this.handlers.terminalRefit.clear();
    this.handlers.terminalFocus.clear();
    this.handlers.terminalScroll.clear();
    this.handlers.windowBlur.clear();
    this.handlers.windowFocus.clear();
    this.handlers.visibilityChange.clear();
  }
}

// Singleton instance
export const terminalEventBus = new TerminalEventBus();
