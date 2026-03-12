# Windows Icon Setup

To complete the Windows build, you need to provide a Windows icon file (`icon.ico`).

## Option 1: Convert Existing Icon

Convert the existing `icon.icns` to `icon.ico` using one of these methods:

1. **Online Converter**: Visit https://convertico.com/ and upload `icon.icns`
2. **ImageMagick** (if installed):
   ```bash
   magick convert icon.icns icon.ico
   ```

## Option 2: Create New Icon

1. Create a 256x256 PNG image of your app icon
2. Convert it to .ico format using:
   - Online: https://www.icoconverter.com/
   - CLI: `magick convert icon.png -define icon:auto-resize=256,128,96,64,48,32,16 icon.ico`

## After Creating icon.ico

Place `icon.ico` in this `build/` directory. The electron-builder configuration will automatically use it for Windows builds.

## Temporary Solution

If you want to test the build without an icon, you can:
1. Comment out the `"icon": "build/icon.ico"` line in `electron-builder.json5`
2. The app will use the default Electron icon

## Icon Requirements

- Format: .ico
- Recommended sizes: 256x256, 128x128, 64x64, 48x48, 32x32, 16x16 (all in one file)
- The build will use the appropriate size for different Windows UI elements
