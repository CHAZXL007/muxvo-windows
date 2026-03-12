/**
 * Debug Configuration
 *
 * Central debug flags for development and troubleshooting.
 * All debug features are DISABLED by default for optimal performance.
 *
 * To enable debug features:
 * 1. Set the flags below to true
 * 2. OR set environment variables:
 *    - MUXVO_DEBUG_RESIZE=true
 *    - MUXVO_DEBUG_PERF=true
 *    - MUXVO_DEBUG_TERMINAL=true
 */

export const DEBUG_CONFIG = {
  /**
   * Resize Debug
   * Logs all terminal resize events
   * WARNING: HIGH PERFORMANCE IMPACT - causes severe input lag when enabled
   * Location: src/renderer/components/terminal/XTermRenderer.tsx
   */
  resizeDebug:
    process.env.NODE_ENV === 'development' &&
    process.env.MUXVO_DEBUG_RESIZE === 'true',

  /**
   * Performance Logger
   * Logs FPS and event counts every 10 seconds
   * WARNING: Continuous CPU usage from requestAnimationFrame loop
   * Location: src/renderer/App.tsx
   */
  perfLogger:
    process.env.NODE_ENV === 'development' &&
    process.env.MUXVO_DEBUG_PERF === 'true',

  /**
   * Terminal Logging
   * Logs terminal write events (2% sampling)
   * WARNING: Low-medium performance impact on high-volume output
   * Location: src/renderer/components/terminal/XTermRenderer.tsx
   */
  terminalLog:
    process.env.NODE_ENV === 'development' &&
    process.env.MUXVO_DEBUG_TERMINAL === 'true',

  // Helper functions for cleaner code
  isResizeDebug: () => DEBUG_CONFIG.resizeDebug,
  isPerfLogger: () => DEBUG_CONFIG.perfLogger,
  isTerminalLog: () => DEBUG_CONFIG.terminalLog,
} as const;

/**
 * Usage examples:
 *
 * // In components
 * import { DEBUG_CONFIG } from '@/shared/utils/debug-config';
 *
 * if (DEBUG_CONFIG.isResizeDebug()) {
 *   console.log('Resize event');
 * }
 *
 * // In environment
 * // Windows CMD:
 * set MUXVO_DEBUG_RESIZE=true && npm run dev
 *
 * // Windows PowerShell:
 * $env:MUXVO_DEBUG_RESIZE="true"; npm run dev
 *
 * // Linux/macOS:
 * MUXVO_DEBUG_RESIZE=true npm run dev
 */
