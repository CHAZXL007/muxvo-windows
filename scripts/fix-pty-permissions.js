#!/usr/bin/env node
/**
 * Fix node-pty spawn-helper permissions on Unix-like systems.
 * This script is safe to run on all platforms - it's a no-op on Windows.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function isUnix() {
  return process.platform !== 'win32';
}

function fixPermissions() {
  if (!isUnix()) {
    console.log('Skipping permission fix on Windows');
    return;
  }

  const nodeModulesPath = path.join(__dirname, '..', 'node_modules', 'node-pty', 'prebuilds');
  const platforms = ['darwin-arm64', 'darwin-x64', 'linux-arm64', 'linux-x64'];

  let fixedCount = 0;

  for (const platform of platforms) {
    const helperPath = path.join(nodeModulesPath, platform, 'spawn-helper');

    if (fs.existsSync(helperPath)) {
      try {
        fs.chmodSync(helperPath, 0o755);
        console.log(`Fixed permissions: ${helperPath}`);
        fixedCount++;
      } catch (error) {
        console.warn(`Warning: Could not fix permissions for ${helperPath}: ${error.message}`);
      }
    }
  }

  if (fixedCount > 0) {
    console.log(`✓ node-pty spawn-helper permissions fixed (${fixedCount} files)`);
  } else {
    console.log('No node-pty spawn-helper files found (may not be installed yet)');
  }
}

fixPermissions();
