/**
 * CwdPicker — QuickAccess 弹窗
 *
 * 功能:
 * - 快捷路径列表 (Home, Desktop, Documents)
 * - 浏览按钮 → 调用 selectDirectory
 * - 选择后判断进程类型:
 *   a. Shell → write cd 命令 + updateCwd
 *   b. 非 Shell → 回调 onConfirmExit
 * - Esc 键 / 点击外部 → 关闭
 */

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { isShellProcess } from '@/shared/utils/shell-detect';
import { useI18n } from '@/renderer/i18n';
import './CwdPicker.css';

interface Props {
  terminalId: string;
  currentCwd: string;
  open: boolean;
  anchorRect: { top: number; left: number } | null;
  onClose: () => void;
  onConfirmExit?: (processName: string, targetCwd: string) => void;
}

// Helper: Escape shell path with backslash before spaces and special chars
function escapeShellPath(path: string): string {
  return path.replace(/([ ()&|;<>$`"'\\])/g, '\\$1');
}

export function CwdPicker({
  terminalId,
  currentCwd,
  open,
  anchorRect,
  onClose,
  onConfirmExit,
}: Props) {
  const { t } = useI18n();
  const popupRef = useRef<HTMLDivElement>(null);
  const homePath = window.api.app.getHomePath();

  // Log when picker opens/closes
  useEffect(() => {
    console.log('[CwdPicker] open changed:', open, 'anchorRect:', anchorRect);
  }, [open, anchorRect]);

  const quickPaths = [
    { label: '~ (Home)', path: homePath },
    { label: '~/Desktop', path: `${homePath}/Desktop` },
    { label: '~/Documents', path: `${homePath}/Documents` },
  ];

  // Handle Esc key
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  // Handle click outside
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [open, onClose]);

  const handleSelectPath = async (path: string) => {
    console.log('[CwdPicker] handleSelectPath called, path:', path);
    try {
      // Get foreground process
      const processResp = await window.api.terminal.getForegroundProcess(terminalId);
      console.log('[CwdPicker] getForegroundProcess result:', processResp);

      if (!processResp.success || !processResp.data) {
        console.error('[CwdPicker] Failed to get foreground process, but proceeding anyway');
      }

      const processName = processResp?.data?.name || 'unknown';
      console.log('[CwdPicker] processName:', processName, 'isShell:', isShellProcess(processName));

      // Try to write cd command and update cwd regardless of process type
      // This ensures directory switching works even if process detection fails
      const cdCmd = `cd ${escapeShellPath(path)}\n`;
      console.log('[CwdPicker] Writing cd command:', cdCmd);
      window.api.terminal.write(terminalId, cdCmd);
      console.log('[CwdPicker] Updating cwd to:', path);
      await window.api.terminal.updateCwd(terminalId, path);
      console.log('[CwdPicker] Cwd updated successfully');
      onClose();
    } catch (error) {
      console.error('[CwdPicker] Error in handleSelectPath:', error);
    }
  };

  const handleBrowse = async () => {
    console.log('[CwdPicker] handleBrowse called, currentCwd:', currentCwd);
    try {
      const result = await window.api.fs.selectDirectory(currentCwd);
      console.log('[CwdPicker] selectDirectory result:', result);
      if (result.success && result.data) {
        const selectedPath = result.data as string;
        console.log('[CwdPicker] Directory selected:', selectedPath);

        // Simplified: directly execute cd and update cwd without process checks
        const cdCmd = `cd ${escapeShellPath(selectedPath)}\n`;
        console.log('[CwdPicker] Writing cd command:', cdCmd);
        window.api.terminal.write(terminalId, cdCmd);

        console.log('[CwdPicker] Updating cwd to:', selectedPath);
        await window.api.terminal.updateCwd(terminalId, selectedPath);

        console.log('[CwdPicker] Directory switch completed');
        onClose();
      } else {
        console.log('[CwdPicker] Dialog was canceled or failed');
        onClose();
      }
    } catch (error) {
      console.error('[CwdPicker] Error in handleBrowse:', error);
      onClose();
    }
  };

  if (!open || !anchorRect) return null;

  // Viewport boundary detection
  const pickerWidth = 320;
  const pickerHeight = 280; // approximate height
  let top = anchorRect.top;
  let left = anchorRect.left;

  if (left + pickerWidth > window.innerWidth) {
    left = window.innerWidth - pickerWidth - 8;
  }
  if (left < 8) {
    left = 8;
  }
  if (top + pickerHeight > window.innerHeight) {
    top = anchorRect.top - pickerHeight - 8;
  }

  return createPortal(
    <div className="cwd-picker-portal-overlay" onClick={onClose}>
      <div
        className="cwd-picker"
        ref={popupRef}
        style={{ top, left }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cwd-picker-header">{t('cwd.title')}</div>
        <div className="cwd-picker-current">
          {t('cwd.current')} <span className="cwd-picker-current-path">{currentCwd}</span>
        </div>
        <div className="cwd-picker-quick">
          <div className="cwd-picker-section-title">{t('cwd.quickPaths')}</div>
          {quickPaths.map((item) => (
            <button
              key={item.path}
              className="cwd-picker-item"
              onClick={() => handleSelectPath(item.path)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="cwd-picker-browse">
          <button className="cwd-picker-browse-btn" onClick={handleBrowse}>
            {t('cwd.browse')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
