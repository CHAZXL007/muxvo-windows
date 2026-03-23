/**
 * FS IPC Handlers
 *
 * Handles fs:read-dir, fs:read-file, fs:write-file IPC channels.
 */

import { ipcMain, dialog, shell, clipboard, Menu, BrowserWindow } from 'electron';
import { promises as fsp } from 'fs';
import { join, resolve, normalize } from 'path';
import { homedir, tmpdir } from 'os';
import { IPC_CHANNELS } from '@/shared/constants/channels';
import type {
  FileEntry,
  ReadDirRequest,
  ReadFileRequest,
  WriteFileRequest,
} from '@/shared/types/fs.types';

/** Directories where writeFile is allowed */
const WRITABLE_ROOTS = [
  join(homedir(), '.muxvo'),
  join(homedir(), '.claude'),
  join(homedir(), '.codex'),
  join(homedir(), '.gemini'),
  tmpdir(),
];

/**
 * Check whether `targetPath` falls under one of the allowed writable roots.
 * Uses resolve + normalize to prevent path-traversal attacks.
 */
function isWritablePath(targetPath: string): boolean {
  const resolved = normalize(resolve(targetPath));
  return WRITABLE_ROOTS.some((root) => resolved.startsWith(normalize(resolve(root))));
}

export function createFsHandlers() {
  return {
    async readDir(params: ReadDirRequest): Promise<Record<string, unknown>> {
      try {
        const entries = await fsp.readdir(params.path, { withFileTypes: true });
        const fileEntries: FileEntry[] = entries.map((entry) => ({
          name: entry.name,
          path: join(params.path, entry.name),
          isDirectory: entry.isDirectory(),
        }));
        return { success: true, data: fileEntries };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        const code = (err as NodeJS.ErrnoException).code ?? 'FS_ERROR';
        return { success: false, error: { code, message } };
      }
    },

    async readFile(params: ReadFileRequest): Promise<Record<string, unknown>> {
      try {
        if (params.encoding === 'base64') {
          const buffer = await fsp.readFile(params.path);
          return { success: true, data: { content: buffer.toString('base64'), encoding: 'base64' } };
        }
        const content = await fsp.readFile(params.path, 'utf-8');
        return { success: true, data: { content, encoding: 'utf-8' } };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        const code = (err as NodeJS.ErrnoException).code ?? 'FS_ERROR';
        return { success: false, error: { code, message } };
      }
    },

    async writeFile(params: WriteFileRequest): Promise<Record<string, unknown>> {
      const resolved = normalize(resolve(params.path));

      if (!isWritablePath(resolved)) {
        // Allow overwriting files that already exist on disk (editor save semantics)
        try {
          await fsp.access(resolved);
        } catch {
          return {
            success: false,
            error: { code: 'PERMISSION_DENIED', message: 'Path is outside writable directories and file does not exist' },
          };
        }
      }

      try {
        // Atomic write: write to tmp file then rename
        const tmpPath = `${resolved}.muxvo-tmp-${Date.now()}`;
        if (params.encoding === 'base64') {
          await fsp.writeFile(tmpPath, Buffer.from(params.content, 'base64'));
        } else {
          await fsp.writeFile(tmpPath, params.content, 'utf-8');
        }
        await fsp.rename(tmpPath, resolved);
        return { success: true };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        const code = (err as NodeJS.ErrnoException).code ?? 'FS_ERROR';
        return { success: false, error: { code, message } };
      }
    },

    async selectDirectory(params?: { defaultPath?: string }, parentWindow?: BrowserWindow | null): Promise<Record<string, unknown>> {
      console.log('[selectDirectory] Starting dialog, parentWindow:', parentWindow?.id, 'defaultPath:', params?.defaultPath);

      try {
        // Ensure parent window is valid and visible
        if (parentWindow && !parentWindow.isDestroyed()) {
          if (!parentWindow.isVisible()) {
            console.log('[selectDirectory] Making parent window visible');
            parentWindow.show();
          }
          console.log('[selectDirectory] Focusing parent window');
          parentWindow.focus();
        } else {
          console.log('[selectDirectory] No valid parent window, will use default');
        }

        console.log('[selectDirectory] Calling dialog.showOpenDialog...');
        const result = await dialog.showOpenDialog(parentWindow || undefined, {
          properties: ['openDirectory'],
          defaultPath: params?.defaultPath,
        });

        console.log('[selectDirectory] Dialog result - canceled:', result.canceled, 'filePaths:', result.filePaths);

        if (result.canceled || result.filePaths.length === 0) {
          console.log('[selectDirectory] User canceled or no file selected');
          return { success: false };
        }

        console.log('[selectDirectory] Directory selected:', result.filePaths[0]);
        return { success: true, data: result.filePaths[0] };
      } catch (error) {
        console.error('[selectDirectory] Error:', error);
        return { success: false, error: { message: String(error) } };
      }
    },
  };
}

// Legacy export for tests
export const fsHandlers = createFsHandlers();

/**
 * Register FS IPC handlers with ipcMain.
 */
export function registerFsHandlers(): void {
  const handlers = createFsHandlers();

  ipcMain.handle(IPC_CHANNELS.FS.READ_DIR, async (_event, params: ReadDirRequest) => {
    return handlers.readDir(params);
  });

  ipcMain.handle(IPC_CHANNELS.FS.READ_FILE, async (_event, params: ReadFileRequest) => {
    return handlers.readFile(params);
  });

  ipcMain.handle(IPC_CHANNELS.FS.WRITE_FILE, async (_event, params: WriteFileRequest) => {
    return handlers.writeFile(params);
  });

  ipcMain.handle(IPC_CHANNELS.FS.SELECT_DIRECTORY, async (event, params?: { defaultPath?: string }) => {
    const parentWindow = BrowserWindow.fromWebContents(event.sender);
    console.log('[MUXVO:FS] selectDirectory called, defaultPath:', params?.defaultPath, 'parentWindow:', parentWindow?.id);

    // Ensure the dialog is shown in the next tick to avoid UI blocking
    return new Promise((resolve) => {
      setImmediate(async () => {
        try {
          const result = await handlers.selectDirectory(params, parentWindow);
          console.log('[MUXVO:FS] selectDirectory result:', result);
          resolve(result);
        } catch (error) {
          console.error('[MUXVO:FS] selectDirectory error:', error);
          resolve({ success: false, error: { message: String(error) } });
        }
      });
    });
  });

  // Right-click context menu for file/folder items
  ipcMain.handle(IPC_CHANNELS.FS.SHOW_FILE_MENU, async (_event, p: { path: string; isDirectory: boolean; x: number; y: number }) => {
    return new Promise<{ action: string | null }>((resolve) => {
      const template: Electron.MenuItemConstructorOptions[] = [
        { label: '复制路径', click: () => { clipboard.writeText(p.path); resolve({ action: 'copy-path' }); } },
        { label: '在 Finder 中打开', click: () => { shell.showItemInFolder(p.path); resolve({ action: 'reveal' }); } },
      ];

      if (!p.isDirectory) {
        template.push(
          { type: 'separator' },
          { label: '用默认应用打开', click: () => { shell.openPath(p.path); resolve({ action: 'open-default' }); } },
        );
      }

      const menu = Menu.buildFromTemplate(template);
      menu.popup({
        x: p.x,
        y: p.y,
        window: BrowserWindow.getFocusedWindow() || undefined,
        callback: () => resolve({ action: null }),
      });
    });
  });
}
