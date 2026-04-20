const { ipcMain, app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { scanConfigFiles } = require('./src/lib/file-scanner');
const { parseConfigFiles } = require('./src/lib/config-parser');

const profileName = process.env.OCX_PROFILE || 'ws';

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    frame: false,
    backgroundColor: '#1a1a2e',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src/pages/home.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('config:scan', async () => {
  const homeDir = os.homedir();
  const cwd = process.cwd();

  const files = scanConfigFiles(homeDir, cwd, profileName);
  const { configs, sourceMap, errors } = parseConfigFiles(files);

  return {
    files,
    configs,
    sourceMap,
    errors,
    profileName
  };
});

ipcMain.handle('config:read-file', async (event, filePath) => {
  try {
    const expandedPath = filePath.replace(/^~/, os.homedir());
    const content = fs.readFileSync(expandedPath, 'utf-8');
    const stats = fs.statSync(expandedPath);
    return {
      content,
      size: stats.size,
      modified: stats.mtime.toISOString(),
      error: null
    };
  } catch (err) {
    return {
      content: null,
      size: 0,
      modified: null,
      error: err.message
    };
  }
});

ipcMain.handle('app:get-profile', async () => {
  return profileName;
});

ipcMain.handle('window:minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('window:maximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.handle('window:close', () => {
  if (mainWindow) mainWindow.close();
});
