# Config Vis — Agent Reference

## Project Overview

Config Vis is an Electron app that visually maps the OpenCode config hierarchy.

## Electron Docs Reference

Main docs path: https://github.com/electron/electron/blob/main/docs/

### Key Resources for This Project

**IPC (Main ↔ Renderer Communication):**
- IPC Main: https://github.com/electron/electron/blob/main/docs/api/ipc-main.md
- IPC Renderer: https://github.com/electron/electron/blob/main/docs/api/ipc-renderer.md
- Context Bridge: https://github.com/electron/electron/blob/main/docs/api/context-bridge.md

**Window Management:**
- BrowserWindow: https://github.com/electron/electron/blob/main/docs/api/browser-window.md
- BaseWindow: https://github.com/electron/electron/blob/main/docs/api/base-window.md

**File System:**
- Native File Drag & Drop: https://github.com/electron/electron/blob/main/docs/tutorial/native-file-drag-drop.md
- dialog: https://github.com/electron/electron/blob/main/docs/api/dialog.md

**Process:**
- Process Object: https://github.com/electron/electron/blob/main/docs/api/process.md
- Environment Variables: https://github.com/electron/electron/blob/main/docs/api/environment-variables.md

**Security:**
- Security Strategies: https://github.com/electron/electron/blob/main/docs/tutorial/security.md
- Process Sandboxing: https://github.com/electron/electron/blob/main/docs/tutorial/sandbox.md

**Distribution:**
- Application Distribution: https://github.com/electron/electron/blob/main/docs/tutorial/application-distribution.md

### All API Modules

**Main Process:**
- app, autoUpdater, BaseWindow, BrowserWindow, contentTracing, desktopCapturer, dialog, globalShortcut, inAppPurchase, ImageView, ipcMain, Menu, MenuItem, MessageChannelMain, MessagePortMain, nativeTheme, net, netLog, Notification, powerMonitor, powerSaveBlocker, protocol, pushNotifications, safeStorage, screen, ServiceWorkerMain, session, ShareMenu, systemPreferences, TouchBar, Tray, utilityProcess, View, webContents, webFrameMain, WebContentsView

**Renderer Process:**
- contextBridge, ipcRenderer, webFrame

**Both Processes:**
- clipboard (non-sandboxed), crashReporter, nativeImage, shell (non-sandboxed)

## Architecture Notes

- Main process (main.js): Node.js, has full file system access
- Preload (preload.js): Context bridge, exposes safe APIs to renderer
- Renderer (src/): Vanilla HTML/CSS/JS, no Node.js access

## Development

- Run: `npm start` from /Volumes/T7/projects/config-vis/
- DevTools: Press Cmd+Option+I (macOS) or Ctrl+Shift+I (Windows/Linux)