# Windows Build Guide for Muxvo

## Prerequisites

To build Muxvo on Windows, you need to install the following tools:

### Option 1: Install Build Tools (Recommended for Development)

Install Windows Build Tools:

```powershell
# Run PowerShell as Administrator
npm install --global windows-build-tools
```

Or manually install:
- **Python 3.x**: https://www.python.org/downloads/
- **Visual Studio Build Tools**:
  1. Download Visual Studio Installer
  2. Install "Desktop development with C++" workload
  3. Include "Windows 10/11 SDK" and "C++ CMake tools"

### Option 2: Use Prebuilt Binaries (Faster)

Add `.npmrc` configuration to use prebuilt binaries:

```bash
# Set environment variables
npm config set msvs_version 2022
```

## Current Issue

The build is failing because `node-pty` needs to compile native modules on Windows.

Error: `GetCommitHash.bat` is missing - this indicates the need for full build tools.

## Solutions

### Solution 1: Install Visual Studio Build Tools (Most Reliable)

1. **Download Visual Studio Build Tools**:
   - Go to: https://visualstudio.microsoft.com/downloads/
   - Download "Build Tools for Visual Studio 2022"

2. **Install Required Components**:
   - Run the installer
   - Select "Desktop development with C++"
   - Ensure these components are checked:
     - MSVC v143 - VS 2022 C++ x64/x86 build tools
     - Windows 11 SDK (or Windows 10 SDK)
     - C++ CMake tools for Visual Studio

3. **Restart Command Prompt** after installation

4. **Clean and Rebuild**:
   ```bash
   cd D:\终端多开\muxvo-main\muxvo-main
   rmdir /s /q node_modules
   npm install
   npm run dist:win
   ```

### Solution 2: Use Prebuilt node-pty

If you don't want to install Visual Studio, try using prebuilt binaries:

1. **Check if prebuilt binaries are available**:
   ```bash
   npm install node-pty --target_platform=win32
   ```

2. **If successful, rebuild**:
   ```bash
   npm run dist:win
   ```

### Solution 3: Alternative - Use Docker (Advanced)

Build in a Linux container and cross-compile for Windows (complex setup).

## Quick Start Script

Create a file `install-build-tools.bat`:

```batch
@echo off
echo Installing Windows Build Tools...
powershell -Command "npm install --global windows-build-tools"
echo.
echo Please restart your command prompt and run:
echo cd D:\终端多开\muxvo-main\muxvo-main
echo npm install
echo npm run dist:win
```

## Verification

Check if tools are installed:

```bash
# Check Python
python --version

# Check MSBuild
"C:\Program Files\Microsoft Visual Studio\2022\BuildTools\MSBuild\Current\Bin\MSBuild.exe" -version

# Or check if node-gyp can find Visual Studio
npm config get msvs_version
```

## Additional Resources

- node-gyp Windows setup: https://github.com/nodejs/node-gyp#on-windows
- Visual Studio Build Tools: https://visualstudio.microsoft.com/downloads/
- windows-build-tools: https://github.com/felixrieseberg/windows-build-tools

## Support

If you continue to have issues:
1. Ensure all prerequisites are installed
2. Restart your command prompt/terminal
3. Try running as Administrator
4. Check that Python is in your PATH
