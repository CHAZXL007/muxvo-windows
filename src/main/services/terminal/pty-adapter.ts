/**
 * PTY Adapter — 封装 node-pty，提供依赖注入接口
 * 测试时可替换为 mock，生产时使用真实 node-pty
 */
import * as pty from 'node-pty';

export interface PtyProcess {
  pid: number;
  write(data: string): void;
  resize(cols: number, rows: number): void;
  kill(): void;
  onData(callback: (data: string) => void): void;
  onExit(callback: (exitCode: number) => void): void;
}

export interface PtyAdapter {
  spawn(shell: string, cwd: string, cols: number, rows: number): PtyProcess;
  getDefaultShell(): string;
}

export function createRealPtyAdapter(): PtyAdapter {
  return {
    spawn(shell, cwd, cols, rows) {
      // Clean env: remove CLAUDECODE to allow running Claude Code in spawned terminals
      const env = { ...process.env };
      delete env.CLAUDECODE;

      // macOS: ensure TERM_PROGRAM is set so zsh emits OSC 7 (cwd tracking)
      // In packaged mode, process.env lacks TERM_PROGRAM since app launches from Finder/Dock.
      // macOS's /etc/zshrc only sources /etc/zshrc_Apple_Terminal (which emits OSC 7)
      // when TERM_PROGRAM == 'Apple_Terminal'.
      if (process.platform === 'darwin' && !env.TERM_PROGRAM) {
        env.TERM_PROGRAM = 'Apple_Terminal';
      }

      // macOS: ensure LANG is UTF-8 for proper CJK character display in terminal.
      // Packaged apps launched from Finder/Dock may have LANG unset or 'C',
      // causing Chinese/Japanese/Korean characters in paths to display as \M-^Q0 etc.
      if (process.platform === 'darwin' && (!env.LANG || env.LANG === 'C' || env.LANG === 'POSIX')) {
        env.LANG = 'en_US.UTF-8';
      }

      // Windows: ensure proper code page for UTF-8
      if (process.platform === 'win32') {
        env.CHCP_CP = '65001'; // UTF-8 code page
      }

      // Platform-specific shell arguments
      const shellArgs = process.platform === 'win32' ? [] : ['--login'];

      const proc = pty.spawn(shell, shellArgs, {
        cwd,
        cols,
        rows,
        name: 'xterm-256color',
        env,
        // Windows: Disable ConPTY to avoid "AttachConsole failed" errors
        // Falls back to legacy Win32 console API which is more stable
        conpty: process.platform === 'win32' ? false : undefined,
      });
      return {
        pid: proc.pid,
        write: (data) => proc.write(data),
        resize: (c, r) => proc.resize(c, r),
        kill: () => proc.kill(),
        onData: (cb) => {
          proc.onData(cb);
        },
        onExit: (cb) => {
          proc.onExit(({ exitCode }) => cb(exitCode));
        },
      };
    },
    getDefaultShell() {
      if (process.platform === 'win32') {
        // On Windows, prefer PowerShell if available, otherwise cmd.exe
        const powershell = process.env.POWERSHELL_PATH || 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';
        const cmd = process.env.COMSPEC || 'C:\\Windows\\System32\\cmd.exe';

        // Try to detect if PowerShell is available
        try {
          require('fs').existsSync(powershell);
          return powershell;
        } catch {
          return cmd;
        }
      }
      return process.env.SHELL || '/bin/zsh';
    },
  };
}
