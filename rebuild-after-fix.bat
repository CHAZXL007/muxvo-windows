@echo off
REM Muxvo Performance Fix - Quick Rebuild Script
REM This script cleans and rebuilds the app after performance fixes

echo ========================================
echo Muxvo Performance Fix - Rebuild
echo ========================================
echo.

echo [1/4] Cleaning build cache...
if exist out rmdir /s /q out
if exist dist rmdir /s /q dist
echo ✓ Build cache cleaned
echo.

echo [2/4] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ✗ npm install failed
    pause
    exit /b 1
)
echo ✓ Dependencies installed
echo.

echo [3/4] Building application...
call npm run dist:win
if %errorlevel% neq 0 (
    echo ✗ Build failed
    pause
    exit /b 1
)
echo ✓ Build completed successfully
echo.

echo [4/4] Build output:
echo.
echo Generated files:
dir /b dist\*.exe
echo.

echo ========================================
echo ✓ Rebuild Complete!
echo ========================================
echo.
echo Performance fixes applied:
echo   ✓ Disabled RESIZE_DEBUG (major impact)
echo   ✓ Disabled performance logger (reduced CPU)
echo   ✓ Disabled terminal sampling logs
echo.
echo The application should now be significantly more responsive!
echo.
echo To test:
echo   1. Run: dist\Muxvo Setup 0.5.0.exe
echo   2. Or run: dist\win-unpacked\Muxvo.exe
echo   3. Try typing quickly in the terminal
echo.
echo For testing guide, see: PERFORMANCE_TEST.md
echo.
pause
