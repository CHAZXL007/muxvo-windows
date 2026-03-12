@echo off
REM Muxvo Windows Build Tools Installer
REM This script helps install the required tools for building on Windows

echo ========================================
echo Muxvo Windows Build Tools Installer
echo ========================================
echo.

REM Check if running as administrator
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [!] This script requires Administrator privileges
    echo [*] Please right-click and run as Administrator
    echo.
    pause
    exit /b 1
)

echo [*] Checking for Python...
python --version >nul 2>&1
if %errorLevel% neq 0 (
    echo [X] Python not found
    echo [*] Installing Python via windows-build-tools...
    npm install --global windows-build-tools --python=3.12.0 --python_virtualenv=no
) else (
    echo [OK] Python is installed
)

echo.
echo [*] Checking for Visual Studio Build Tools...
where msbuild >nul 2>&1
if %errorLevel% neq 0 (
    echo [X] Visual Studio Build Tools not found
    echo.
    echo Please install Visual Studio Build Tools manually:
    echo 1. Download from: https://visualstudio.microsoft.com/downloads/
    echo 2. Install "Build Tools for Visual Studio 2022"
    echo 3. Select "Desktop development with C++" workload
    echo 4. Restart this script after installation
    echo.
    pause
    exit /b 1
) else (
    echo [OK] Visual Studio Build Tools are installed
)

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Close this command prompt
echo 2. Open a new command prompt
echo 3. Navigate to project directory:
echo    cd D:\终端多开\muxvo-main\muxvo-main
echo 4. Install dependencies:
echo    npm install
echo 5. Build for Windows:
echo    npm run dist:win
echo.
pause
