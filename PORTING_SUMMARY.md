# Muxvo macOS → Windows 移植总结

## 已完成的工作

### 1. ✅ 跨平台脚本支持
- **修改**: `package.json` 中的 `postinstall` 脚本
- **新增**: `scripts/fix-pty-permissions.js` - 跨平台的权限修复脚本
- **说明**: 自动检测平台并仅在 Unix 系统上执行 chmod

### 2. ✅ Windows PTY 适配器
- **修改**: `src/main/services/terminal/pty-adapter.ts`
- **更改内容**:
  - 添加 Windows 平台 shell 检测（PowerShell 和 cmd.exe）
  - Windows UTF-8 代码页支持（CHCP_CP=65001）
  - 平台特定的 shell 参数

### 3. ✅ Windows 进程检测
- **修改**: `src/main/services/terminal/foreground-detector.ts`
- **更改内容**:
  - `getForegroundProcessName()`: 使用 wmic 替代 ps
  - `getForegroundChildPid()`: 使用 wmic 替代 pgrep
  - `getProcessCwd()`: 使用 wmic 替代 lsof

### 4. ✅ Windows 构建配置
- **修改**: `electron-builder.json5`
- **新增**: Windows 构建目标
  - NSIS 安装程序（x64 和 arm64）
  - 便携版（portable）
- **修改**: `package.json`
  - 添加 `dist:win` 脚本
  - 添加 `prebuild` 钩子

### 5. ✅ 构建准备脚本
- **新增**: `scripts/prepare-build.js` - 平台资源检查
- **新增**: `build/WINDOWS_ICON_README.md` - 图标准备指南
- **新增**: `.npmrc` - npm 镜像配置

### 6. ✅ 文档和工具
- **新增**: `WINDOWS_BUILD_GUIDE.md` - Windows 构建完整指南
- **新增**: `install-build-tools.bat` - 自动安装构建工具脚本

## 文件修改清单

### 核心代码修改
```
src/main/services/terminal/pty-adapter.ts          - Windows PTY 支持
src/main/services/terminal/foreground-detector.ts   - Windows 进程检测
```

### 构建配置修改
```
electron-builder.json5                               - Windows 构建目标
package.json                                         - 新的构建脚本
.npmrc                                               - 镜像源配置
```

### 新增文件
```
scripts/fix-pty-permissions.js                       - 跨平台权限修复
scripts/prepare-build.js                             - 构建前检查
build/WINDOWS_ICON_README.md                         - 图标说明
WINDOWS_BUILD_GUIDE.md                               - 构建指南
install-build-tools.bat                              - 工具安装脚本
```

## 仍需完成的工作

### 🔧 必须完成

1. **安装构建工具** ⚠️
   ```bash
   # 方案 1: 自动安装（推荐）
   .\install-build-tools.bat

   # 方案 2: 手动安装
   # 下载 Visual Studio Build Tools 2022
   # 安装 "Desktop development with C++" 工作负载
   ```

2. **准备应用图标**
   ```
   将 build/icon.icns 转换为 build/icon.ico
   参考: build/WINDOWS_ICON_README.md
   ```

3. **测试构建**
   ```bash
   cd D:\终端多开\muxvo-main\muxvo-main
   npm install
   npm run dist:win
   ```

### 📝 可选优化

1. **测试终端功能**
   - PowerShell 支持
   - CMD 支持
   - Git Bash 支持

2. **性能测试**
   - 进程检测速度
   - 终端渲染性能

3. **UI 适配**
   - Windows 11 窗口样式
   - 任务栏集成
   - 系统托盘

## 已知问题

### 当前阻塞问题
- **node-pty 编译失败**: 需要 Visual Studio Build Tools
  - 错误: `GetCommitHash.bat` not found
  - 解决: 参考 `WINDOWS_BUILD_GUIDE.md`

### 平台差异说明

1. **Dock 图标** (macOS 专有)
   - Windows 上会自动禁用（代码已有平台检查）

2. **进程检测**
   - macOS: ps, pgrep, lsof
   - Windows: wmic (已实现)

3. **Shell 路径**
   - macOS: /bin/zsh
   - Windows: PowerShell 或 cmd.exe (已实现)

## 测试清单

- [ ] 安装 Visual Studio Build Tools
- [ ] npm install 成功
- [ ] npm run dev 开发模式运行
- [ ] npm run dist:win 构建成功
- [ ] 安装程序生成 (.exe)
- [ ] 便携版生成
- [ ] 应用程序启动
- [ ] 终端创建和销毁
- [ ] 进程检测功能
- [ ] 工作目录追踪

## 快速开始

### 完整构建流程

```bash
# 1. 安装构建工具（仅需一次）
.\install-build-tools.bat

# 2. 重启命令提示符

# 3. 安装依赖
cd D:\终端多开\muxvo-main\muxvo-main
npm install

# 4. 构建 Windows 版本
npm run dist:win

# 5. 查看构建结果
# dist/ 目录包含:
#   - Muxvo Setup 0.5.0.exe (NSIS 安装程序)
#   - Muxvo-portable-0.5.0-x64.exe (便携版)
```

## 技术细节

### 依赖项

**核心依赖**:
- electron 34.0.0
- react 19.0.0
- xterm 6.0.0
- node-pty 1.1.0 ⚠️ 需要编译

**编译要求**:
- Python 3.x
- Visual Studio Build Tools 2022
- node-gyp

### 架构支持

- ✅ x64 (64位)
- ✅ arm64 (ARM 架构，如 Surface Pro X)

## 后续支持

如有问题，请检查：
1. `WINDOWS_BUILD_GUIDE.md` - 详细的构建指南
2. `build/WINDOWS_ICON_README.md` - 图标准备
3. 项目 GitHub Issues

---

**状态**: 🟡 代码修改完成，等待构建环境配置

**下一步**: 安装 Visual Studio Build Tools 并运行构建
