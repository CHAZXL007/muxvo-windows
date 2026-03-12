#!/usr/bin/env node
/**
 * Prepare build environment for the target platform.
 * This script ensures platform-specific resources are available.
 */

const fs = require('fs');
const path = require('path');

const BUILD_DIR = path.join(__dirname, '..', 'build');

function ensureWindowsIcon() {
  if (process.platform !== 'win32') {
    console.log('Skipping Windows icon check (not on Windows)');
    return;
  }

  const iconPath = path.join(BUILD_DIR, 'icon.ico');

  if (fs.existsSync(iconPath)) {
    console.log('✓ Windows icon found:', iconPath);
    return;
  }

  console.warn('⚠ Windows icon not found:', iconPath);
  console.warn('');
  console.warn('The build will use the default Electron icon.');
  console.warn('');
  console.warn('To add a custom icon:');
  console.warn('1. Read build/WINDOWS_ICON_README.md for instructions');
  console.warn('2. Place icon.ico in the build/ directory');
  console.warn('');
}

function ensureMacIcon() {
  if (process.platform !== 'darwin') {
    console.log('Skipping macOS icon check (not on macOS)');
    return;
  }

  const iconPath = path.join(BUILD_DIR, 'icon.icns');

  if (fs.existsSync(iconPath)) {
    console.log('✓ macOS icon found:', iconPath);
  } else {
    console.warn('⚠ macOS icon not found:', iconPath);
  }
}

function main() {
  console.log('Preparing build environment for', process.platform);
  console.log('');

  ensureWindowsIcon();
  ensureMacIcon();

  console.log('');
  console.log('Build preparation complete.');
}

main();
